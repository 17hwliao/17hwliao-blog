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
	{ kind: 'kernel', tag: 'KERN', text: 'Linux version 6.12.0-neon-17hwliao (next@16.4.6-turbopack) #1 SMP PREEMPT_DYNAMIC', delay: 40 },
	{ kind: 'kernel', tag: 'KERN', text: 'Command line: BOOT_IMAGE=/vmlinuz-neon root=/dev/bento0 ro theme=dark accent=#e63946', delay: 32 },
	{ kind: 'kernel', tag: 'KERN', text: 'CPU: React-19 Concurrent Fiber @ 60Hz · GPU: WebGL2 Zenbot Rig Pipeline', delay: 34 },
	{ kind: 'kernel', tag: 'KERN', text: 'Memory: 258 static routes pre-rendered · zero-dependency WebAudio heap allocated', delay: 38 },
	{ kind: 'section', tag: 'INIT', text: ':: running early hook [neon-theme-bootstrap]', delay: 75 },
	{ kind: 'ok', tag: ' OK ', text: 'Applied visual tokens: data-theme=dark data-bento-style=neon data-bento-border=custom.', delay: 55 },
	{ kind: 'sub', tag: '    ', text: '├─ palette   : primary=#e63946 surface=#080b11 grid=32px nine-slice=active', delay: 30 },
	{ kind: 'sub', tag: '    ', text: '└─ motion    : route-grid=enabled reduced-motion=media-guarded', delay: 34 },
	{ kind: 'section', tag: 'MNT ', text: ':: mounting content filesystems & verifying integrity', delay: 95 },
	{ kind: 'ok', tag: ' OK ', text: 'Mounted /public/blogs/index.json (227 articles · UTF-8 · sorted desc).', delay: 70 },
	{ kind: 'sub', tag: '    ', text: '├─ Goland    : 127 notes   │  JAVA : 98 notes', delay: 28 },
	{ kind: 'sub', tag: '    ', text: '└─ Music     : 1 note      │  云原生 : 1 note', delay: 30 },
	{ kind: 'ok', tag: ' OK ', text: 'Mounted /src/app/projects/list.json (10 open-source engineering works).', delay: 80 },
	{ kind: 'sub', tag: '    ', text: '├─ systems   : zamap · agentmesh · sql-sentinel · trpc-agent-go', delay: 28 },
	{ kind: 'sub', tag: '    ', text: '├─ apps      : zenbot · ai-help-chat · zelife · zenix · table-card', delay: 28 },
	{ kind: 'sub', tag: '    ', text: '└─ tooling   : skill (stage-pilot · zeview · Zyntax · spec-and-dispatch)', delay: 32 },
	{ kind: 'ok', tag: ' OK ', text: 'Verified docs/project-showcase-captures.json — 67/67 SHA-256 digests matched.', delay: 145 },
	{ kind: 'section', tag: 'RIG ', text: ':: starting companion & interactive daemons', delay: 90 },
	{ kind: 'ok', tag: ' OK ', text: 'Started zenbot-rig.service — WebGL 19-part skeleton & 19 expressions loaded.', delay: 110 },
	{ kind: 'sub', tag: '    ', text: '├─ schemes   : aurora · crimson · claude · qwen · minimax · harness · chatgpt', delay: 30 },
	{ kind: 'sub', tag: '    ', text: '├─ motions   : 15 active (stand/jump/hop/look/turn/nod/shake/spin/sit/walk/run/wave/bow/shiver/flap)', delay: 30 },
	{ kind: 'sub', tag: '    ', text: '└─ hitbox    : outer pointer-events=none · core torso=54x92px passthrough', delay: 34 },
	{ kind: 'ok', tag: ' OK ', text: 'Started visitor-memory.service — 2-stage greeting & last-read tracker armed.', delay: 85 },
	{ kind: 'ok', tag: ' OK ', text: 'Started webaudio-synth.service — CHIME / HEARTBEAT / CARD_HOVER / AMBIENT[3ch].', delay: 115 },
	{ kind: 'ok', tag: ' OK ', text: 'Started stw-focus-studio.service — /clock pomodoro(25/5/15) + canvas oscilloscope.', delay: 75 },
	{ kind: 'ok', tag: ' OK ', text: 'Started guestbook-giscus.service — 17hwliao/17hwliao-blog Discussions + 4 warm notes.', delay: 70 },
	{ kind: 'info', tag: 'EXEC', text: 'router.prefetch(["/", "/projects", "/blog", "/guestbook", "/clock", "/stw", "/about"])', delay: 95 }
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
		const active = document.activeElement instanceof HTMLElement ? document.activeElement : null
		const backgrounds = Array.from(document.querySelectorAll<HTMLElement>('main, body > header, body > footer, .bento-control-dock'))
		const inert = backgrounds.map(node => node.inert)
		backgrounds.forEach(node => {
			node.inert = true
		})
		skipRef.current?.focus({ preventScroll: true })

		const formatElapsed = () => ((performance.now() - startedAt) / 1000).toFixed(3).padStart(7, ' ')

		const complete = () => {
			if (finished) return
			finished = true
			timers.forEach(clearTimeout)
			clearInterval(spinTimer)
			setClosing(true)
			markBootComplete()
			timers.push(setTimeout(onComplete, 460))
		}
		finishRef.current = complete

		const maybeFinish = () => {
			if (finished || readyTriggered || !linesDone || !pageLoaded || !fontsLoaded || !rigReady || !turntableReady) return
			readyTriggered = true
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
			maybeFinish()
		}
		const onRigReady = () => {
			rigReady = true
			maybeFinish()
		}
		const onTurntableReady = () => {
			turntableReady = true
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

		const charInterval = 16
		const cmdDuration = BOOT_COMMAND.length * charInterval
		for (let i = 1; i <= BOOT_COMMAND.length; i++) {
			timers.push(setTimeout(() => setCommandLength(i), i * charInterval))
		}

		let elapsed = cmdDuration + 110
		BOOT_SEQUENCE.forEach((item, index) => {
			elapsed += item.delay
			timers.push(
				setTimeout(() => {
					setEntries(prev => [...prev, { time: formatElapsed(), kind: item.kind, tag: item.tag, text: item.text }])
					if (index === BOOT_SEQUENCE.length - 1) {
						linesDone = true
						maybeFinish()
					}
				}, elapsed)
			)
		})

		// Hard watchdog so slow external assets never trap the user
		timers.push(setTimeout(complete, 9500))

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
					<span>LINES: {entries.length}/{BOOT_SEQUENCE.length} · CLICK OR ESC TO SKIP</span>
				</footer>
			</div>
		</div>
	)
}
