'use client'

import { useEffect, useRef, useState } from 'react'
import '@/styles/boot-terminal.css'
import { useButtonTick } from '@/hooks/use-button-tick'

export const BOOT_SESSION_KEY = '17hwliao-boot-seen-v1'
let bootedInMemory = false

export function shouldRunBootTerminal(options: { reducedMotion: boolean; alreadyBooted: boolean }) {
	return !options.reducedMotion && !options.alreadyBooted
}

export function isBootSkipKey(key: string) {
	return ['Escape', 'Enter', ' ', 'Spacebar'].includes(key)
}

export function hasBootedThisSession() {
	try {
		return bootedInMemory || window.sessionStorage.getItem(BOOT_SESSION_KEY) === '1'
	} catch {
		return bootedInMemory
	}
}

export function markBootComplete() {
	bootedInMemory = true
	try {
		window.sessionStorage.setItem(BOOT_SESSION_KEY, '1')
	} catch {
		/* session memory fallback */
	}
}

type BootKind = 'ok' | 'info' | 'kernel' | 'sub' | 'section'

interface BootStep {
	kind: BootKind
	tag: string
	text: string
	delay: number
}

const BOOT_COMMAND = 'boot --kernel=17hwliao-neon --mount=all --zenbot=19parts --mode=interactive'

const BOOT_SEQUENCE: BootStep[] = [
	{ kind: 'kernel', tag: 'KERN', text: 'Linux version 6.12.0-neon-17hwliao (next@16.4.6-turbopack) #1 SMP PREEMPT_DYNAMIC', delay: 32 },
	{ kind: 'kernel', tag: 'KERN', text: 'Command line: BOOT_IMAGE=/vmlinuz-neon root=/dev/bento0 ro theme=dark accent=#e63946', delay: 26 },
	{ kind: 'kernel', tag: 'KERN', text: 'BIOS-provided physical RAM map: [mem 0x00000000-0x0009fbff] usable · WebGL2 heap ready', delay: 26 },
	{ kind: 'kernel', tag: 'KERN', text: 'ACPI: Core revision 20261210 · CPU: React-19 Concurrent Fiber @ 60Hz (19 workers)', delay: 28 },
	{ kind: 'kernel', tag: 'KERN', text: 'Memory: 258 static routes pre-rendered · zero-dependency WebAudio PCM buffer allocated', delay: 28 },
	{ kind: 'kernel', tag: 'KERN', text: 'NET: Registered PF_INET6 / HTTP2 static edge transport · strict referrer & CSP checks', delay: 28 },
	{ kind: 'section', tag: 'INIT', text: ':: running early hook [neon-theme-bootstrap]', delay: 55 },
	{ kind: 'ok', tag: ' OK ', text: 'Applied visual tokens: data-theme=dark data-bento-style=neon data-bento-border=custom.', delay: 42 },
	{ kind: 'sub', tag: '    ', text: '├─ palette   : primary=#e63946 surface=#080b11 border=rgba(230,57,70,0.28)', delay: 24 },
	{ kind: 'sub', tag: '    ', text: '├─ geometry  : bento-grid=12col nine-slice=active scanline=3px-subtle', delay: 24 },
	{ kind: 'sub', tag: '    ', text: '└─ motion    : route-grid=enabled reduced-motion=media-guarded', delay: 24 },
	{ kind: 'section', tag: 'MNT ', text: ':: mounting content filesystems & verifying integrity', delay: 65 },
	{ kind: 'ok', tag: ' OK ', text: 'Mounted /public/blogs/index.json (227 articles · UTF-8 · sorted desc).', delay: 52 },
	{ kind: 'sub', tag: '    ', text: '├─ Goland    : 127 notes   │  JAVA : 98 notes', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '├─ Music     : 1 note      │  云原生 : 1 note', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '└─ renderer  : marked@17 + shiki(one-dark-pro/one-light) + katex@0.19', delay: 24 },
	{ kind: 'ok', tag: ' OK ', text: 'Mounted /src/app/projects/list.json (10 open-source engineering works).', delay: 55 },
	{ kind: 'sub', tag: '    ', text: '├─ systems   : zamap · agentmesh · sql-sentinel · trpc-agent-go', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '├─ apps      : zenbot · ai-help-chat · zelife · zenix · table-card', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '└─ tooling   : skill (stage-pilot · zeview · Zyntax · spec-and-dispatch)', delay: 24 },
	{ kind: 'ok', tag: ' OK ', text: 'Mounted /about pre-rendered profile · 0ms static HTML hydration verified.', delay: 48 },
	{ kind: 'ok', tag: ' OK ', text: 'Verified docs/project-showcase-captures.json — 67/67 SHA-256 digests matched.', delay: 85 },
	{ kind: 'section', tag: 'RIG ', text: ':: starting companion & WebGL rendering daemons', delay: 65 },
	{ kind: 'ok', tag: ' OK ', text: 'Started zenbot-rig.service — WebGL 19-part skeleton & 19 expressions pipeline.', delay: 75 },
	{ kind: 'sub', tag: '    ', text: '├─ schemes   : aurora · crimson · claude · qwen · minimax · harness · chatgpt', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '├─ motions   : 15 active (stand/jump/hop/look/turn/nod/shake/spin/sit/walk/run/wave/bow/shiver/flap)', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '├─ turntable : 24-frame 360deg atlas · pointer-scrub + auto-orbit armed', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '└─ hitbox    : outer pointer-events=none · core torso=54x92px passthrough', delay: 24 },
	{ kind: 'ok', tag: ' OK ', text: 'Started visitor-memory.service — 2-stage greeting & last-read tracker armed.', delay: 55 },
	{ kind: 'section', tag: 'SVC ', text: ':: starting interactive workspace & audio subsystems', delay: 60 },
	{ kind: 'ok', tag: ' OK ', text: 'Started webaudio-synth.service — CHIME / HEARTBEAT / CARD_HOVER / AMBIENT[3ch].', delay: 65 },
	{ kind: 'sub', tag: '    ', text: '├─ rain      : white-noise highpass@850Hz · gain=smooth-ramp', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '├─ ocean     : brown-noise lowpass@320Hz · lfo=0.09Hz tide-mod', delay: 22 },
	{ kind: 'sub', tag: '    ', text: '└─ drone     : dual-oscillator 110Hz/165Hz ±3¢ detune', delay: 22 },
	{ kind: 'ok', tag: ' OK ', text: 'Started stw-focus-studio.service — /clock pomodoro(25/5/15) + canvas oscilloscope.', delay: 55 },
	{ kind: 'ok', tag: ' OK ', text: 'Started guestbook-giscus.service — 17hwliao/17hwliao-blog Discussions + 4 warm notes.', delay: 55 },
	{ kind: 'ok', tag: ' OK ', text: 'Started github-heatmap.service — contribution calendar snapshot linked.', delay: 48 },
	{ kind: 'info', tag: 'EXEC', text: 'router.prefetch(["/", "/projects", "/blog", "/about", "/guestbook", "/clock", "/stw"])', delay: 65 }
]

const SLOW_WAIT_STREAM: Array<{ kind: BootKind; tag: string; text: string }> = [
	{ kind: 'info', tag: 'SYNC', text: 'streaming zenbot-rig 19-part PNG textures into WebGL2 framebuffer...' },
	{ kind: 'sub', tag: '    ', text: '├─ atlas     : decoding 24-frame turntable sprite sheet (RGBA)...' },
	{ kind: 'info', tag: 'WAIT', text: 'awaiting document.fonts.ready (monospace + CJK glyph metrics)...' },
	{ kind: 'sub', tag: '    ', text: '├─ layout    : locking nine-slice card borders & neon glow layers...' },
	{ kind: 'info', tag: 'NET ', text: 'edge CDN keep-alive · verifying static bundle & asset integrity...' },
	{ kind: 'sub', tag: '    ', text: '├─ cache     : warming SVG icon registry & route prefetch buffers...' },
	{ kind: 'kernel', tag: 'KERN', text: 'scheduler yield: keeping compositor responsive @ 60Hz while assets settle...' },
	{ kind: 'info', tag: 'SYNC', text: 'calibrating Zenbot bottom roam bounds & sit-full baseline...' }
]

const SPINNER = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

export function BootTerminal({ onComplete }: { onComplete: () => void }) {
	const root = useRef<HTMLDivElement>(null)
	const bodyRef = useRef<HTMLDivElement>(null)
	useButtonTick(root)

	const [commandLength, setCommandLength] = useState(0)
	const [entries, setEntries] = useState<Array<{ time: string; kind: BootKind; tag: string; text: string }>>([])
	const [spinnerIdx, setSpinnerIdx] = useState(0)
	const [readyReached, setReadyReached] = useState(false)
	const [closing, setClosing] = useState(false)
	const finishRef = useRef<() => void>(() => {})
	const skipRef = useRef<HTMLButtonElement>(null)

	useEffect(() => {
		if (typeof document !== 'undefined' && document.documentElement?.dataset) {
			delete document.documentElement.dataset.bootPending
		}
		let finished = false
		let linesDone = false
		const hasDom = typeof document !== 'undefined' && typeof document.getElementById === 'function'
		let pageLoaded = typeof document === 'undefined' || document.readyState === 'complete'
		let fontsLoaded = typeof document === 'undefined' || !('fonts' in document)
		let rigReady = !hasDom || document.documentElement?.dataset?.zenbotRigReady === '1'
		let turntableReady = !hasDom || !document.getElementById('zenbot-spin-area') || document.documentElement?.dataset?.zenbotTurntableReady === '1'
		let readyTriggered = false

		const startedAt = performance.now()
		const timers: ReturnType<typeof setTimeout>[] = []
		let waitInterval: ReturnType<typeof setInterval> | null = null
		let waitStep = 0
		const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
		const backgrounds = Array.from(document.querySelectorAll<HTMLElement>('main, body > header, body > footer, .bento-control-dock'))
		const inert = backgrounds.map(node => node.inert)
		backgrounds.forEach(node => {
			node.inert = true
		})
		skipRef.current?.focus({ preventScroll: true })

		const formatElapsed = () => ((performance.now() - startedAt) / 1000).toFixed(3).padStart(7, ' ')

		const stopWaitStream = () => {
			if (waitInterval !== null) {
				clearInterval(waitInterval)
				waitInterval = null
			}
		}

		const startWaitStream = () => {
			if (finished || readyTriggered || waitInterval !== null) return
			waitInterval = setInterval(() => {
				if (finished || readyTriggered) {
					stopWaitStream()
					return
				}
				const idx = waitStep++
				const item =
					idx < SLOW_WAIT_STREAM.length
						? SLOW_WAIT_STREAM[idx]
						: {
								kind: 'info' as BootKind,
								tag: 'POLL',
								text: `barrier tick #${idx - SLOW_WAIT_STREAM.length + 1} · rig=${rigReady ? 'ok' : 'loading'} turntable=${turntableReady ? 'ok' : 'loading'} fonts=${fontsLoaded ? 'ok' : 'loading'} dom=${pageLoaded ? 'ok' : 'loading'}`
							}
				setEntries(prev => [...prev, { time: formatElapsed(), kind: item.kind, tag: item.tag, text: item.text }])
			}, 340)
		}

		const complete = () => {
			if (finished) return
			finished = true
			timers.forEach(clearTimeout)
			clearInterval(spinTimer)
			stopWaitStream()
			setClosing(true)
			markBootComplete()
			timers.push(setTimeout(onComplete, 460))
		}
		finishRef.current = complete

		const maybeFinish = () => {
			if (finished || readyTriggered || !linesDone || !pageLoaded || !fontsLoaded || !rigReady || !turntableReady) return
			readyTriggered = true
			stopWaitStream()
			setEntries(prev => [
				...prev,
				{
					time: formatElapsed(),
					kind: 'ok',
					tag: ' OK ',
					text: 'Reached target Graphical Bento Session — Zenbot rig, turntable & fonts ready.'
				}
			])
			setReadyReached(true)
			timers.push(setTimeout(complete, 420))
		}

		const onLoad = () => {
			pageLoaded = true
			if (linesDone && !finished && !readyTriggered) {
				setEntries(prev => [...prev, { time: formatElapsed(), kind: 'ok', tag: ' OK ', text: 'window.load complete — all document resources settled.' }])
			}
			maybeFinish()
		}
		const onRigReady = () => {
			rigReady = true
			if (linesDone && !finished && !readyTriggered) {
				setEntries(prev => [...prev, { time: formatElapsed(), kind: 'ok', tag: ' OK ', text: 'zenbot-rig.service ready — 19-part WebGL companion online.' }])
			}
			maybeFinish()
		}
		const onTurntableReady = () => {
			turntableReady = true
			if (linesDone && !finished && !readyTriggered) {
				setEntries(prev => [...prev, { time: formatElapsed(), kind: 'ok', tag: ' OK ', text: 'zenbot-turntable ready — 24-frame 360deg atlas decoded.' }])
			}
			maybeFinish()
		}
		if (!pageLoaded) {
			window.addEventListener('load', onLoad, { once: true })
		}
		if (!rigReady) {
			window.addEventListener('zenbot:rig-ready', onRigReady, { once: true })
		}
		if (!turntableReady) {
			window.addEventListener('zenbot:turntable-ready', onTurntableReady, { once: true })
		}
		if (!fontsLoaded && document.fonts?.ready) {
			void document.fonts.ready
				.then(() => {
					fontsLoaded = true
					maybeFinish()
				})
				.catch(() => {
					fontsLoaded = true
					maybeFinish()
				})
		}

		const spinTimer = setInterval(() => {
			setSpinnerIdx(prev => (prev + 1) % SPINNER.length)
		}, 80)

		const charInterval = 14
		const cmdDuration = BOOT_COMMAND.length * charInterval
		for (let i = 1; i <= BOOT_COMMAND.length; i++) {
			timers.push(setTimeout(() => setCommandLength(i), i * charInterval))
		}

		let elapsed = cmdDuration + 90
		BOOT_SEQUENCE.forEach((item, index) => {
			elapsed += item.delay
			timers.push(
				setTimeout(() => {
					setEntries(prev => [...prev, { time: formatElapsed(), kind: item.kind, tag: item.tag, text: item.text }])
					if (index === BOOT_SEQUENCE.length - 1) {
						linesDone = true
						maybeFinish()
						if (!readyTriggered && !finished) startWaitStream()
					}
				}, elapsed)
			)
		})

		// Hard watchdog so slow external assets never trap the user
		timers.push(setTimeout(complete, 12000))

		const onKey = (event: KeyboardEvent) => {
			if (isBootSkipKey(event.key)) {
				event.preventDefault()
				event.stopPropagation()
				complete()
			}
			if (event.key === 'Tab') {
				event.preventDefault()
				skipRef.current?.focus()
			}
		}
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
		const onPreference = () => {
			if (reduced.matches) complete()
		}
		onPreference()
		window.addEventListener('keydown', onKey, true)
		reduced.addEventListener('change', onPreference)

		return () => {
			timers.forEach(clearTimeout)
			clearInterval(spinTimer)
			stopWaitStream()
			window.removeEventListener('load', onLoad)
			window.removeEventListener('zenbot:rig-ready', onRigReady)
			window.removeEventListener('zenbot:turntable-ready', onTurntableReady)
			window.removeEventListener('keydown', onKey, true)
			reduced.removeEventListener('change', onPreference)
			backgrounds.forEach((node, index) => {
				node.inert = inert[index]
			})
			if (active?.isConnected) active.focus({ preventScroll: true })
		}
	}, [onComplete])

	useEffect(() => {
		if (bodyRef.current) {
			bodyRef.current.scrollTop = bodyRef.current.scrollHeight
		}
	}, [entries.length])

	const waitingAssets = entries.length >= BOOT_SEQUENCE.length && !readyReached

	return (
		<div
			ref={root}
			data-button-tick-scope
			className={'boot-terminal' + (closing ? ' is-closing' : '')}
			aria-hidden={closing}
			onClick={() => finishRef.current()}>
			<div className='boot-screen' role='dialog' aria-modal='true' aria-label='系统开机自检终端'>
				<header className='boot-header-bar'>
					<span className='boot-header-title'>17HWLIAO // NEON LINUX CONSOLE · TTY1</span>
					<button
						ref={skipRef}
						type='button'
						className='boot-skip-btn'
						onClick={event => {
							event.stopPropagation()
							finishRef.current()
						}}>
						SKIP [ESC]
					</button>
				</header>

				<div ref={bodyRef} className='boot-body'>
					<p className='boot-eyebrow'>GNU/Linux 17hwliao-blog 6.12.0-neon (x86_64) · Personal Engineering Lab</p>
					<p className='boot-system'>Last login: interactive session · Press ESC or click anywhere to skip boot sequence</p>

					<p className='boot-command'>
						<span className='boot-user'>17hwliao@blog</span>:<span className='boot-path'>~</span>$ {BOOT_COMMAND.slice(0, commandLength)}
						{commandLength < BOOT_COMMAND.length && <span className='boot-cursor'>█</span>}
					</p>

					<div className='boot-log' aria-live='polite'>
						{entries.map((entry, index) => (
							<p key={index} className={`boot-line boot-line--${entry.kind}`}>
								<span className='boot-time'>[{entry.time}]</span>{' '}
								{entry.kind === 'sub' ? (
									<span className='boot-sub-indent'>{entry.text}</span>
								) : entry.kind === 'section' ? (
									<span className='boot-section-text'>{entry.text}</span>
								) : (
									<>
										<span className={`boot-log-tag is-${entry.kind}`}>[{entry.tag}]</span>
										<span>{entry.text}</span>
									</>
								)}
							</p>
						))}
					</div>

					<p className='boot-prompt'>
						{readyReached ? (
							<>
								<span className='boot-log-tag is-ok'>[READY]</span> handoff to graphical bento workspace... <span className='boot-cursor'>█</span>
							</>
						) : waitingAssets ? (
							<>
								<span className='boot-spinner'>{SPINNER[spinnerIdx]}</span> waiting for Zenbot rig, turntable &amp; web fonts...
							</>
						) : (
							<>
								<span className='boot-spinner'>{SPINNER[spinnerIdx]}</span> booting subsystems ({entries.length}/{BOOT_SEQUENCE.length})...
							</>
						)}
					</p>
				</div>

				<footer className='boot-footer-bar'>
					<span>STATUS: {readyReached ? 'ONLINE' : waitingAssets ? 'AWAITING PAGE LOAD' : 'BOOTING'}</span>
					<span>LINES: {entries.length}/{Math.max(entries.length, BOOT_SEQUENCE.length)} · CLICK OR ESC TO SKIP</span>
				</footer>
			</div>
		</div>
	)
}
