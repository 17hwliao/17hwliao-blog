export interface VisitorMemory {
	version: 1
	visitCount: number
	lastVisitAt: number
	lastPath: string | null
	lastTitle: string | null
}
export interface GreetingStep {
	delayMs: number
	motion: 'look' | 'wave' | 'hop' | 'nod' | 'bow' | 'spin'
	face: 'surprised' | 'pout' | 'happy' | 'wink' | 'sleepy' | 'worried'
	text: string
	holdMs: number
	links?: { href: string; label: string }[]
}
export interface GreetingScript {
	kind: 'first-visit' | 'returning' | 'late-night'
	visitCount: number
	steps: GreetingStep[]
}
export const VISITOR_MEMORY_KEY = 'zenbot-visitor-memory-v1'
export const SESSION_GREETED_KEY = 'zenbot-session-greeted-v1'
let fallback: VisitorMemory | null = null
let sessionGreeted = false
function localStore() {
	try { return typeof window === 'undefined' ? null : window.localStorage } catch { return null }
}
export function isSafeReadingPath(path: unknown): path is string {
	if (typeof path !== 'string' || !/^\/(?!\/)/.test(path) || /[?#:\\\s\u0000-\u001f]/.test(path)) return false
	try {
		const decoded = decodeURIComponent(path)
		return !/[?#:\\\s\u0000-\u001f]/.test(decoded) && !decoded.startsWith('//') && !/(?:^|\/)\.{1,2}(?:\/|$)/.test(decoded) && !/^\/(?:write|edit|live2d)(?:\/|$)/.test(decoded)
	} catch { return false }
}
export function loadVisitorMemory(storage: Pick<Storage, 'getItem'> | null = localStore()): VisitorMemory | null {
	if (!storage) return fallback
	try {
		const raw = storage.getItem(VISITOR_MEMORY_KEY)
		if (!raw) return null
		const m = JSON.parse(raw)
		if (m?.version !== 1 || !Number.isSafeInteger(m.visitCount) || m.visitCount < 1 || !Number.isFinite(m.lastVisitAt) || m.lastVisitAt < 0 || !(m.lastPath === null || isSafeReadingPath(m.lastPath)) || !(m.lastTitle === null || typeof m.lastTitle === 'string' && m.lastTitle.length <= 160)) return null
		return { version: 1, visitCount: m.visitCount, lastVisitAt: m.lastVisitAt, lastPath: m.lastPath, lastTitle: m.lastTitle }
	} catch { return fallback }
}
function save(memory: VisitorMemory, storage: Pick<Storage, 'setItem'> | null) {
	fallback = memory
	try { storage?.setItem(VISITOR_MEMORY_KEY, JSON.stringify(memory)) } catch { /* memory-only mode */ }
}
export function recordVisitorSession(storage: Pick<Storage, 'getItem' | 'setItem'> | null = localStore(), nowMs = Date.now()) {
	const previous = loadVisitorMemory(storage)
	const memory: VisitorMemory = { version: 1, visitCount: Math.min(Number.MAX_SAFE_INTEGER, (previous?.visitCount ?? 0) + 1), lastVisitAt: nowMs, lastPath: previous?.lastPath ?? null, lastTitle: previous?.lastTitle ?? null }
	save(memory, storage)
	return { memory, isFirstVisit: !previous, previousPath: previous?.lastPath ?? null, previousTitle: previous?.lastTitle ?? null }
}
export function rememberVisitedPage(pathname: string, title: string, storage: Pick<Storage, 'getItem' | 'setItem'> | null = localStore()): void {
	if (!isSafeReadingPath(pathname)) return
	const memory = loadVisitorMemory(storage)
	if (memory) save({ ...memory, lastPath: pathname, lastTitle: title.trim().slice(0, 160) || null }, storage)
}
export function hasGreetedVisitor() { return sessionGreeted }
// Claim only when the opening actually starts; safe under StrictMode and blocked storage.
export function claimVisitorGreeting(): boolean {
	if (sessionGreeted) return false
	try {
		if (window.sessionStorage.getItem(SESSION_GREETED_KEY)) { sessionGreeted = true; return false }
		window.sessionStorage.setItem(SESSION_GREETED_KEY, '1')
	} catch { /* memory-only mode */ }
	sessionGreeted = true
	return true
}
export function buildZenbotGreeting(params: { isFirstVisit: boolean; visitCount: number; hour: number; currentPath: string; previousPath: string | null; previousTitle: string | null }): GreetingScript {
	const { isFirstVisit, visitCount, hour, currentPath, previousPath, previousTitle } = params
	if (isFirstVisit) return { kind: 'first-visit', visitCount, steps: [
		{ delayMs: 0, face: 'pout', motion: 'look', holdMs: 2400, text: '……咦？还真有新的访客点进来了啊？' },
		{ delayMs: 1850, face: 'happy', motion: 'wave', holdMs: 6500, text: '咳咳——欢迎来到 17hwliao 的小站！我是 Zenbot，点我就能逛项目、翻笔记，还能给我换 7 套配色哦～', links: [{ href: '/projects', label: '去看实战项目' }, { href: '/blog', label: '翻翻技术笔记' }] }
	] }
	const late = hour >= 0 && hour < 5
	const links = isSafeReadingPath(previousPath) && previousPath !== currentPath && previousTitle ? [{ href: previousPath, label: '继续看：' + previousTitle.slice(0, 160) }] : undefined
	return { kind: late ? 'late-night' : 'returning', visitCount, steps: [{ delayMs: 0, face: late ? 'sleepy' : 'wink', motion: late ? 'bow' : 'hop', holdMs: 6500, text: late ? `第 ${visitCount} 次到访啦，还没睡呀？记得让眼睛休息一下，小站明天也在。` : `哟，你又回来啦！欢迎第 ${visitCount} 次逛小站～`, links }] }
}
