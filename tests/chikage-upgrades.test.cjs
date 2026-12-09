const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadSource } = require('./helpers/load-source.cjs')

function store(initial = {}) {
	const data = new Map(Object.entries(initial))
	return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}
const memory = () => loadSource()('src/features/assistant/zenbot-memory.ts')
const greetingParams = { isFirstVisit: false, visitCount: 3, hour: 12, currentPath: '/', previousPath: '/blog/example', previousTitle: '上次的笔记' }

test('first visit records versioned memory and plays pout/look before happy/wave', () => {
	const m = memory(), storage = store()
	const visit = m.recordVisitorSession(storage, 1234)
	assert.equal(visit.isFirstVisit, true)
	assert.equal(visit.memory.visitCount, 1)
	assert.equal(m.loadVisitorMemory(storage).lastVisitAt, 1234)
	const script = m.buildZenbotGreeting({ ...greetingParams, isFirstVisit: true, visitCount: 1 })
	assert.equal(script.kind, 'first-visit')
	assert.deepEqual(script.steps.map(step => [step.face, step.motion, step.delayMs]), [['pout', 'look', 0], ['happy', 'wave', 1850]])
	assert.equal(script.steps[0].holdMs, 2400)
	assert.deepEqual(script.steps[1].links.map(link => link.href), ['/projects', '/blog'])
})
test('returning visit increments count and preserves previous reading before writing current page', () => {
	const m = memory(), storage = store()
	m.recordVisitorSession(storage, 100)
	m.rememberVisitedPage('/blog/old', 'Old article', storage)
	const second = m.recordVisitorSession(storage, 200)
	assert.equal(second.isFirstVisit, false)
	assert.equal(second.memory.visitCount, 2)
	assert.equal(second.previousPath, '/blog/old')
	m.rememberVisitedPage('/projects', 'Projects', storage)
	assert.equal(m.loadVisitorMemory(storage).lastPath, '/projects')
	const script = m.buildZenbotGreeting(greetingParams)
	assert.equal(script.kind, 'returning')
	assert.match(script.steps[0].text, /第 3 次/)
	assert.deepEqual(script.steps[0].links, [{ href: '/blog/example', label: '继续看：上次的笔记' }])
})
test('late-night greeting covers midnight through 04:59 but ends at 05:00', () => {
	const m = memory()
	for (const hour of [0, 1, 4]) {
		const script = m.buildZenbotGreeting({ ...greetingParams, hour })
		assert.equal(script.kind, 'late-night')
		assert.equal(script.steps[0].face, 'sleepy')
		assert.equal(script.steps[0].motion, 'bow')
	}
	for (const hour of [5, 12, 23]) assert.equal(m.buildZenbotGreeting({ ...greetingParams, hour }).kind, 'returning')
})
test('reading paths reject external, encoded, privileged and malformed targets', () => {
	const m = memory(), storage = store()
	m.recordVisitorSession(storage)
	m.rememberVisitedPage('/blog/good', 'Good', storage)
	for (const path of ['https://evil.test', '//evil.test', '/?x=y', '/blog#hash', '/write', '/write/one', '/edit/one', '/live2d', '/%2fexternal', '/%5cevil', '/%2e%2e/write', '/blog/../edit', '/bad%ZZ', '/foo\nbar', '/foo:bar']) {
		assert.equal(m.isSafeReadingPath(path), false, path)
		m.rememberVisitedPage(path, 'Bad', storage)
		assert.equal(m.loadVisitorMemory(storage).lastPath, '/blog/good')
		assert.equal(m.buildZenbotGreeting({ ...greetingParams, previousPath: path }).steps[0].links, undefined)
	}
	assert.equal(m.isSafeReadingPath('/blog/%E4%B8%AD%E6%96%87'), true)
	assert.equal(m.buildZenbotGreeting({ ...greetingParams, currentPath: greetingParams.previousPath }).steps[0].links, undefined)
})
test('corrupt memory is discarded and storage exceptions use coherent in-memory state', () => {
	const m = memory()
	for (const raw of ['{bad', '{}', JSON.stringify({ version: 2 }), JSON.stringify({ version: 1, visitCount: -1, lastVisitAt: 0, lastPath: null, lastTitle: null }), JSON.stringify({ version: 1, visitCount: 1, lastVisitAt: 0, lastPath: '//evil', lastTitle: 'Bad' })]) assert.equal(m.loadVisitorMemory(store({ [m.VISITOR_MEMORY_KEY]: raw })), null)
	const blocked = { getItem() { throw new Error('SecurityError') }, setItem() { throw new Error('SecurityError') } }
	assert.equal(m.recordVisitorSession(blocked).isFirstVisit, true)
	m.rememberVisitedPage('/clock', 'Clock', blocked)
	const returned = m.recordVisitorSession(blocked)
	assert.equal(returned.memory.visitCount, 2)
	assert.equal(returned.previousPath, '/clock')
})
test('greeting is claimed once per tab, with blocked-session fallback', () => {
	const previous = global.window
	try {
		global.window = { sessionStorage: store() }
		const m = memory()
		assert.equal(m.claimVisitorGreeting(), true)
		assert.equal(m.claimVisitorGreeting(), false)
		assert.equal(memory().claimVisitorGreeting(), false)
		global.window = { get sessionStorage() { throw new Error('SecurityError') } }
		const blocked = memory()
		assert.equal(blocked.claimVisitorGreeting(), true)
		assert.equal(blocked.claimVisitorGreeting(), false)
	} finally { global.window = previous }
})
test('boot respects session and motion preferences, skip keys and blocked storage', () => {
	const boot = loadSource({ '@/styles/boot-terminal.css': {}, '@/hooks/use-button-tick': {} })('src/components/boot-terminal.tsx')
	assert.equal(boot.shouldRunBootTerminal({ reducedMotion: false, alreadyBooted: false }), true)
	for (const options of [{ reducedMotion: true, alreadyBooted: false }, { reducedMotion: false, alreadyBooted: true }, { reducedMotion: true, alreadyBooted: true }]) assert.equal(boot.shouldRunBootTerminal(options), false)
	for (const key of ['Escape', 'Enter', ' ', 'Spacebar']) assert.equal(boot.isBootSkipKey(key), true)
	for (const key of ['a', 'Tab', 'ArrowRight']) assert.equal(boot.isBootSkipKey(key), false)
	const previous = global.window
	try {
		global.window = { get sessionStorage() { throw new Error('SecurityError') } }
		assert.equal(boot.hasBootedThisSession(), false)
		boot.markBootComplete()
		assert.equal(boot.hasBootedThisSession(), true)
	} finally { global.window = previous }
})
test('pomodoro follows 25/5/15 rhythm and every fourth focus earns a long break', () => {
	const f = loadSource()('src/lib/focus-state.ts')
	let phase = 'focus', completed = 0
	for (let cycle = 1; cycle <= 8; cycle++) {
		const rest = f.nextFocusPhase(phase, completed)
		assert.equal(rest.completed, cycle)
		assert.equal(rest.phase, cycle % 4 === 0 ? 'long-break' : 'short-break')
		assert.equal(rest.remaining, (cycle % 4 === 0 ? 15 : 5) * 60000)
		const focus = f.nextFocusPhase(rest.phase, rest.completed)
		assert.equal(focus.phase, 'focus'); assert.equal(focus.remaining, 25 * 60000)
		phase = focus.phase; completed = focus.completed
	}
	assert.equal(f.formatFocusTime(25 * 60000), '25:00')
	assert.equal(f.formatFocusTime(1), '00:01')
	assert.equal(f.formatFocusTime(-1), '00:00')
	assert.deepEqual([-1, 0, 0.5, 1, 10, NaN, Infinity].map(f.clampVolume), [0, 0, 0.5, 1, 1, 0, 0])
})
test('boot skip is idempotent and removes all timers, listeners and background isolation', () => {
	const saved = { window: global.window, document: global.document, HTMLElement: global.HTMLElement, setTimeout: global.setTimeout, clearTimeout: global.clearTimeout }
	const effects = [], timers = new Map(), listeners = new Map(), background = { inert: false }
	let timerId = 0, completed = 0
	global.HTMLElement = class {}
	global.document = { activeElement: null, querySelectorAll: () => [background] }
	global.window = { sessionStorage: store(), matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener: key => listeners.delete(key) }
	global.setTimeout = (fn, ms) => { timers.set(++timerId, { fn, ms }); return timerId }
	global.clearTimeout = id => timers.delete(id)
	try {
		const { BootTerminal } = loadSource({ react: { useEffect: fn => effects.push(fn), useRef: value => ({ current: value }), useState: value => [value, () => {}] }, '@/styles/boot-terminal.css': {}, '@/hooks/use-button-tick': { useButtonTick() {} } })('src/components/boot-terminal.tsx')
		BootTerminal({ onComplete: () => completed++ })
		const cleanup = effects[0]()
		assert.equal(background.inert, true)
		assert.ok(timers.size > 7, 'typing and log timers are scheduled alongside completion and watchdog')
		const key = listeners.get('keydown')
		key({ key: 'Escape', preventDefault() {}, stopPropagation() {} })
		assert.equal(timers.size, 1)
		key({ key: 'Enter', preventDefault() {}, stopPropagation() {} })
		assert.equal(timers.size, 1)
		const finish = [...timers.values()][0]
		assert.equal(finish.ms, 460)
		finish.fn(); assert.equal(completed, 1)
		cleanup(); assert.equal(timers.size, 0); assert.equal(listeners.size, 0); assert.equal(background.inert, false)
	} finally { Object.assign(global, saved) }
})
test('ambient engine routes three channels, clamps gain, samples analyser and disposes once', async () => {
	const previous = global.AudioContext
	const nodes = [], sources = []
	let closed = 0, resumed = 0
	const param = value => ({ value, setTargetAtTime(next) { this.value = next } })
	function node(extra = {}) { const result = { connect(target) { this.target = target; return target }, disconnect() { this.disconnected = true }, ...extra }; nodes.push(result); return result }
	function source(extra = {}) { const result = node({ starts: 0, stops: 0, start() { this.starts++ }, stop() { this.stops++ }, ...extra }); sources.push(result); return result }
	global.AudioContext = class {
		constructor() { this.state = 'suspended'; this.sampleRate = 20; this.currentTime = 0; this.destination = node() }
		createGain() { return node({ gain: param(1) }) }
		createAnalyser() { return node({ getByteTimeDomainData(target) { target.fill(129) } }) }
		createBuffer(_, length) { return { getChannelData() { return new Float32Array(length) } } }
		createBufferSource() { return source() }
		createBiquadFilter() { return node({ frequency: param(0) }) }
		createOscillator() { return source({ frequency: param(0), detune: param(0) }) }
		async resume() { resumed++; this.state = 'running' }
		async close() { closed++ }
	}
	try {
		const { AmbientAudio } = loadSource()('src/lib/ambient-audio.ts')
		const audio = new AmbientAudio()
		assert.equal(sources.length, 5)
		assert.ok(sources.every(source => source.starts === 1))
		await audio.resume(); assert.equal(resumed, 1)
		audio.setChannelVolume('rain', 9); assert.equal(audio.channels.rain.gain.value, 1)
		audio.setChannelVolume('ocean', -2); assert.equal(audio.channels.ocean.gain.value, 0)
		audio.setMasterMuted(true); assert.equal(audio.master.gain.value, 0)
		const wave = new Uint8Array(32); audio.getWaveform(wave); assert.ok(wave.every(value => value === 129))
		audio.dispose(); audio.dispose()
		assert.equal(closed, 1); assert.ok(sources.every(source => source.stops === 1 && source.disconnected))
		assert.ok(nodes.slice(1).every(node => node.disconnected))
	} finally { global.AudioContext = previous }
})
