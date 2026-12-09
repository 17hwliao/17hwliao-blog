'use client'

import '@/styles/clock-studio.css'
import { useEffect, useRef, useState } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { AmbientAudio, type AmbientChannel } from '@/lib/ambient-audio'
import { FOCUS_DURATIONS, formatFocusTime, nextFocusPhase, type FocusPhase } from '@/lib/focus-state'
import { useButtonTick } from '@/hooks/use-button-tick'

type TimerMode = 'stopwatch' | 'timer' | 'pomodoro'
const CHANNELS: { id: AmbientChannel; label: string; detail: string }[] = [
	{ id: 'rain', label: '细雨', detail: '轻柔雨幕 · 高频白噪' },
	{ id: 'ocean', label: '深海', detail: '缓慢潮汐 · 低频底噪' },
	{ id: 'drone', label: '柔和铺底', detail: '双音微失谐 · 专注陪伴' }
]
const PHASE_LABELS: Record<FocusPhase, string> = { focus: '专注', 'short-break': '短休息', 'long-break': '长休息' }
function formatElapsed(ms: number) {
	const total = Math.floor(ms / 1000)
	const hours = Math.floor(total / 3600)
	return `${hours ? String(hours).padStart(2, '0') + ':' : ''}${String(Math.floor(total / 60) % 60).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}.${String(Math.floor(ms % 1000 / 10)).padStart(2, '0')}`
}
export default function ClockPage() {
	const studio = useRef<HTMLDivElement>(null)
	useButtonTick(studio)
	const [mode, setMode] = useState<TimerMode>('pomodoro')
	const [stopwatch, setStopwatch] = useState(0)
	const [timer, setTimer] = useState(0)
	const [input, setInput] = useState({ hours: 0, minutes: 5, seconds: 0 })
	const [running, setRunning] = useState(false)
	const [laps, setLaps] = useState<number[]>([])
	const [phase, setPhase] = useState<FocusPhase>('focus')
	const [completed, setCompleted] = useState(0)
	const [remaining, setRemaining] = useState(FOCUS_DURATIONS.focus)
	const [goal, setGoal] = useState('')
	const [notice, setNotice] = useState('准备好后，给自己一段专注时间。')
	const anchor = useRef<{ at: number; value: number } | null>(null)
	const [volumes, setVolumes] = useState<Record<AmbientChannel, number>>({ rain: 0.35, ocean: 0, drone: 0 })
	const [playing, setPlaying] = useState(false)
	const [audioPending, setAudioPending] = useState(false)
	const [audioError, setAudioError] = useState('')
	const engine = useRef<AmbientAudio | null>(null)
	const audioBusy = useRef(false)
	const alive = useRef(false)
	const playingRef = useRef(false)
	const canvas = useRef<HTMLCanvasElement>(null)
	useEffect(() => {
		alive.current = true
		const visibility = () => engine.current?.setMasterMuted(document.hidden || !playingRef.current)
		document.addEventListener('visibilitychange', visibility)
		return () => {
			alive.current = false
			document.removeEventListener('visibilitychange', visibility)
			engine.current?.dispose()
			engine.current = null
		}
	}, [])
	useEffect(() => {
		if (!running || !anchor.current) return
		const { at, value } = anchor.current
		const tick = () => {
			const elapsed = Math.max(0, performance.now() - at)
			if (mode === 'stopwatch') setStopwatch(value + elapsed)
			else {
				const left = Math.max(0, value - elapsed)
				if (mode === 'timer') setTimer(left)
				else setRemaining(left)
				if (left === 0) {
					setRunning(false)
					anchor.current = null
					if (mode === 'pomodoro') {
						const next = nextFocusPhase(phase, completed)
						setPhase(next.phase); setCompleted(next.completed); setRemaining(next.remaining)
						setNotice(`${PHASE_LABELS[phase]}结束。接下来是${PHASE_LABELS[next.phase]}，点击开始继续。`)
					} else setNotice('倒计时结束。辛苦啦！')
				}
			}
		}
		const interval = setInterval(tick, 100)
		return () => clearInterval(interval)
	}, [running, mode, phase, completed])
	useEffect(() => {
		const node = canvas.current
		const context = node?.getContext('2d')
		if (!node || !context) return
		let raf = 0
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
		const data = new Uint8Array(512)
		const draw = () => {
			const width = node.clientWidth
			const height = node.clientHeight
			const dpr = Math.min(2, window.devicePixelRatio || 1)
			if (node.width !== Math.round(width * dpr) || node.height !== Math.round(height * dpr)) { node.width = Math.round(width * dpr); node.height = Math.round(height * dpr) }
			context.setTransform(dpr, 0, 0, dpr, 0, 0)
			context.clearRect(0, 0, width, height)
			data.fill(128)
			if (playing && !document.hidden) engine.current?.getWaveform(data)
			context.strokeStyle = getComputedStyle(node).getPropertyValue('--primary-500').trim() || '#e63946'
			context.lineWidth = 1.5
			context.beginPath()
			for (let i = 0; i < data.length; i++) {
				const x = i / (data.length - 1) * width
				const y = height / 2 + (data[i] - 128) / 128 * height * 0.42
				if (i === 0) context.moveTo(x, y); else context.lineTo(x, y)
			}
			context.stroke()
		}
		const loop = () => { draw(); raf = requestAnimationFrame(loop) }
		const refresh = () => {
			cancelAnimationFrame(raf); draw()
			if (playing && !reduced.matches && !document.hidden) raf = requestAnimationFrame(loop)
		}
		refresh()
		reduced.addEventListener('change', refresh)
		document.addEventListener('visibilitychange', refresh)
		window.addEventListener('resize', refresh)
		return () => { cancelAnimationFrame(raf); reduced.removeEventListener('change', refresh); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('resize', refresh) }
	}, [playing])
	function switchMode(next: TimerMode) { setRunning(false); anchor.current = null; setMode(next) }
	function startPause() {
		if (running) { setRunning(false); anchor.current = null; return }
		let value = mode === 'stopwatch' ? stopwatch : mode === 'timer' ? timer : remaining
		if (mode === 'timer' && value === 0) { value = input.hours * 3600000 + input.minutes * 60000 + input.seconds * 1000; setTimer(value) }
		if (mode !== 'stopwatch' && value <= 0) return
		anchor.current = { at: performance.now(), value }; setRunning(true)
		setNotice(mode === 'pomodoro' ? `${PHASE_LABELS[phase]}进行中${goal.trim() ? '：' + goal.trim() : '。'}` : '计时进行中。')
	}
	function reset() {
		setRunning(false); anchor.current = null
		if (mode === 'stopwatch') { setStopwatch(0); setLaps([]) }
		else if (mode === 'timer') setTimer(0)
		else { setPhase('focus'); setCompleted(0); setRemaining(FOCUS_DURATIONS.focus) }
		setNotice('已重置，按自己的节奏重新开始。')
	}
	async function toggleAudio() {
		if (audioBusy.current) return
		if (playingRef.current) { playingRef.current = false; engine.current?.setMasterMuted(true); setPlaying(false); return }
		audioBusy.current = true; setAudioPending(true); setAudioError('')
		try {
			if (!engine.current) engine.current = new AmbientAudio()
			const current = engine.current
			current.setMasterMuted(true)
			for (const { id } of CHANNELS) current.setChannelVolume(id, volumes[id])
			await current.resume()
			if (!alive.current || engine.current !== current) return
			playingRef.current = true; setPlaying(true); current.setMasterMuted(document.hidden)
		} catch {
			if (alive.current) { engine.current?.dispose(); engine.current = null; setAudioError('环境音未能启动，请再次点击播放，或换用支持 Web Audio 的浏览器。') }
		} finally {
			audioBusy.current = false
			if (alive.current) setAudioPending(false)
		}
	}
	const display = mode === 'pomodoro' ? formatFocusTime(remaining) : formatElapsed(mode === 'stopwatch' ? stopwatch : timer)
	const canStart = mode !== 'timer' || timer > 0 || input.hours + input.minutes + input.seconds > 0
	const cycleProgress = completed % 4 || (completed > 0 && phase === 'long-break' ? 4 : 0)
	return <div ref={studio} data-button-tick-scope className='clock-page stw-studio'>
		<PageIntro label='STW / TIME & FOCUS' title='STW 专注工作台' description='留一点时间给当下。25 分钟专注，一场细雨，或只是安静计时。' />
		<div className='stw-layout'>
			<section className='bento-card stw-timer' aria-label='专注计时'>
				<div className='stw-modes' role='group' aria-label='计时模式'>{([['pomodoro', '番茄钟'], ['stopwatch', '秒表'], ['timer', '倒计时']] as const).map(([id, label]) => <button type='button' key={id} aria-pressed={mode === id} onClick={() => switchMode(id)}>{label}</button>)}</div>
				<div className='stw-phase'>{mode === 'pomodoro' ? `${PHASE_LABELS[phase]} / ${phase === 'focus' ? '25' : phase === 'short-break' ? '05' : '15'} MIN` : mode === 'stopwatch' ? '记录每个片段' : '给这一刻设个期限'}</div>
				<div className='stw-time' role='timer' aria-label={display}>{display}</div>
				{mode === 'pomodoro' && <>
					<div className='stw-dots' aria-label={`已完成 ${completed} 段专注，本轮 ${cycleProgress} / 4`}>{[0,1,2,3].map(i => <span key={i} className={i < cycleProgress ? 'is-complete' : ''} />)}<small>每 4 段专注，长休 15 分钟</small></div>
					<label className='stw-goal'>这段时间，想完成什么？<input value={goal} maxLength={120} onChange={event => setGoal(event.target.value)} placeholder='例如：读完一篇笔记，或完成一个小功能' /></label>
				</>}
				{mode === 'timer' && !running && timer === 0 && <div className='stw-duration'>{(['hours','minutes','seconds'] as const).map((unit, i) => <label key={unit}>{['时','分','秒'][i]}<input type='number' min={0} max={i === 0 ? 23 : 59} value={input[unit]} onChange={event => setInput({ ...input, [unit]: Math.max(0, Math.min(i === 0 ? 23 : 59, Number(event.target.value) || 0)) })} /></label>)}</div>}
				<div className='stw-controls'><button type='button' className='stw-primary' onClick={startPause} disabled={!canStart}>{running ? <Pause size={16} /> : <Play size={16} />}{running ? '暂停' : '开始'}</button><button type='button' onClick={reset}><RotateCcw size={15} />重置</button>{mode === 'stopwatch' && <button type='button' disabled={!running} onClick={() => setLaps(previous => [stopwatch, ...previous].slice(0, 100))}>计次</button>}</div>
				<p className='stw-notice' role='status'>{notice}</p>
				{mode === 'stopwatch' && laps.length > 0 && <ol className='stw-laps' aria-label='秒表计次'>{laps.map((lap, i) => <li key={laps.length - i}><span>第 {laps.length - i} 次</span><time>{formatElapsed(lap)}</time></li>)}</ol>}
			</section>
			<section className='bento-card stw-mixer' aria-label='环境音混音器'>
				<header><div><span className='stw-eyebrow'>AMBIENT / LIVE</span><h2>调一段自己的背景声</h2></div><button type='button' disabled={audioPending} aria-busy={audioPending} aria-pressed={playing} onClick={() => void toggleAudio()}>{audioPending ? '启动中' : playing ? '静音' : '播放'}</button></header>
				<p className='stw-helper'>三路声音独立混合。点击播放开启，离开本页即停止。</p>
				<div className='stw-scope'><canvas ref={canvas} aria-label='环境音实时波形' role='img' /><span>{playing ? '正在合成 · 实时波形' : '静音 · 等待播放'}</span></div>
				<div className='stw-channels'>{CHANNELS.map(channel => <label key={channel.id} className='stw-channel'><span><strong>{channel.label}</strong><small>{channel.detail}</small></span><output>{Math.round(volumes[channel.id] * 100)}%</output><input type='range' min={0} max={1} step={0.01} value={volumes[channel.id]} aria-label={`${channel.label}音量`} onChange={event => { const value = Number(event.target.value); setVolumes(previous => ({ ...previous, [channel.id]: value })); engine.current?.setChannelVolume(channel.id, value) }} /></label>)}</div>
				{audioError && <p className='stw-audio-error' role='alert'>{audioError}</p>}
				<p className='stw-helper'>细雨、潮汐和柔和低音。滑到 0 即关闭该路；页面隐藏时自动静音。</p>
			</section>
		</div>
	</div>
}
