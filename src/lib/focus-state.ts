export type FocusPhase = 'focus' | 'short-break' | 'long-break'
export const FOCUS_DURATIONS: Record<FocusPhase, number> = { focus: 25 * 60_000, 'short-break': 5 * 60_000, 'long-break': 15 * 60_000 }
export function nextFocusPhase(phase: FocusPhase, completed: number): { phase: FocusPhase; completed: number; remaining: number } {
	const nextCount = completed + (phase === 'focus' ? 1 : 0)
	const next: FocusPhase = phase !== 'focus' ? 'focus' : nextCount % 4 === 0 ? 'long-break' : 'short-break'
	return { phase: next, completed: nextCount, remaining: FOCUS_DURATIONS[next] }
}
export function clampVolume(value: number) { return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0 }
export function formatFocusTime(ms: number) {
	const seconds = Math.ceil(Math.max(0, ms) / 1000)
	return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
}
