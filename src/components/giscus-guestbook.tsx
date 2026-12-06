'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Github, RefreshCw } from 'lucide-react'
import { GUESTBOOK_CONFIG } from '@/config/guestbook'
import { CARD_HOVER, play } from '@/lib/sound'

type DiscussionMetadata = {
	id: string
	url: string
	reactionCount: number
	totalCommentCount: number
	totalReplyCount: number
}

type GiscusMessage = {
	error?: string
	discussion?: DiscussionMetadata
}

type GuestbookState = {
	status: 'loading' | 'ready' | 'error'
	metadata: DiscussionMetadata | null
	message: string | null
}

const INITIAL_STATE: GuestbookState = {
	status: 'loading',
	metadata: null,
	message: null
}

const LOAD_TIMEOUT_MS = 15_000
const GISCUS_INSTALL_URL = 'https://github.com/apps/giscus/installations/new'

function isDiscussionMetadata(value: unknown): value is DiscussionMetadata {
	if (!value || typeof value !== 'object') return false
	const item = value as Partial<DiscussionMetadata>
	return (
		typeof item.id === 'string' &&
		typeof item.url === 'string' &&
		typeof item.reactionCount === 'number' &&
		Number.isSafeInteger(item.reactionCount) &&
		typeof item.totalCommentCount === 'number' &&
		Number.isSafeInteger(item.totalCommentCount) &&
		typeof item.totalReplyCount === 'number' &&
		Number.isSafeInteger(item.totalReplyCount)
	)
}
function formatCount(value: number | undefined): string {
	return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value.toLocaleString('zh-CN') : '—'
}

export function GiscusGuestbook() {
	const hostRef = useRef<HTMLDivElement>(null)
	const [attempt, setAttempt] = useState(0)
	const [state, setState] = useState<GuestbookState>(INITIAL_STATE)

	useEffect(() => {
		const host = hostRef.current
		if (!host) return

		let active = true
		let frame: HTMLIFrameElement | null = null
		let timeout: ReturnType<typeof setTimeout> | null = null
		host.replaceChildren()
		setState(INITIAL_STATE)

		const fail = (message: string) => {
			if (!active) return
			setState(current => (current.metadata ? current : { ...current, status: 'error', message }))
		}

		const handleMessage = (event: MessageEvent) => {
			if (!active || event.origin !== 'https://giscus.app') return
			if (frame && event.source !== frame.contentWindow) return

			const payload = (event.data as { giscus?: GiscusMessage } | null)?.giscus
			if (!payload) return

			if (payload.error) {
				if (/discussion not found/i.test(payload.error)) {
					frame ??= host.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
					if (frame) {
						if (timeout) {
							clearTimeout(timeout)
							timeout = null
						}
						setState(current => (current.metadata ? current : { status: 'ready', metadata: null, message: null }))
						return
					}
				}
				const notInstalled = /not installed/i.test(payload.error)
				fail(notInstalled ? '仓库还没有安装 giscus App，安装后重新载入即可启用留言和点赞。' : '留言集暂时无法连接 GitHub，请稍后重新载入。')
				return
			}
			if (isDiscussionMetadata(payload.discussion)) {
				frame ??= host.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
				if (timeout) {
					clearTimeout(timeout)
					timeout = null
				}
				setState({ status: 'ready', metadata: payload.discussion, message: null })
			}
		}

		const script = document.createElement('script')
		script.src = 'https://giscus.app/client.js'
		script.async = true
		script.crossOrigin = 'anonymous'
		script.dataset.repo = GUESTBOOK_CONFIG.repo
		script.dataset.repoId = GUESTBOOK_CONFIG.repoId
		script.dataset.category = GUESTBOOK_CONFIG.category
		script.dataset.categoryId = GUESTBOOK_CONFIG.categoryId
		script.dataset.mapping = 'specific'
		script.dataset.term = GUESTBOOK_CONFIG.term
		script.dataset.strict = '1'
		script.dataset.reactionsEnabled = '1'
		script.dataset.emitMetadata = '1'
		script.dataset.inputPosition = 'top'
		script.dataset.theme = 'dark_dimmed'
		script.dataset.lang = 'zh-CN'
		script.dataset.loading = 'eager'
		script.onerror = () => fail('无法载入 GitHub 留言组件，请检查网络后重试。')

		window.addEventListener('message', handleMessage)
		host.appendChild(script)
		let polls = 0
		const frameWatcher = setInterval(() => {
			frame = host.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
			polls += 1
			if (frame) {
				clearInterval(frameWatcher)
				setState(current => (current.status === 'loading' ? { status: 'ready', metadata: null, message: null } : current))
			} else if (polls >= 60) {
				clearInterval(frameWatcher)
			}
		}, 250)
		timeout = setTimeout(() => {
			if (!frame) fail('留言组件载入超时，请检查网络或稍后重试。')
		}, LOAD_TIMEOUT_MS)

		return () => {
			active = false
			window.removeEventListener('message', handleMessage)
			clearInterval(frameWatcher)
			if (timeout) clearTimeout(timeout)
			script.remove()
			host.replaceChildren()
		}
	}, [attempt])

	const retry = () => {
		play(CARD_HOVER)
		setAttempt(value => value + 1)
	}

	return (
		<section className='bento-card guestbook-discussion' data-ui-surface='panel' aria-labelledby='guestbook-discussion-title'>
			<div className='guestbook-toolbar'>
				<div>
					<span className='guestbook-section-label'>LIVE DISCUSSION</span>
					<h2 id='guestbook-discussion-title'>留言与点赞</h2>
					<p>
						<span className='guestbook-auth-dot' aria-hidden='true' />
						通过 GitHub 登录后即可留言；每一条留言和 reaction 都会公开保存。
					</p>
				</div>
				<button
					type='button'
					className='guestbook-refresh'
					onClick={retry}
					aria-busy={state.status === 'loading'}
					disabled={state.status === 'loading'}>
					<RefreshCw size={14} className={state.status === 'loading' ? 'is-spinning' : ''} />
					{state.status === 'loading' ? '正在同步' : '重新载入'}
				</button>
			</div>

			<div className='guestbook-stats' aria-live='polite' aria-atomic='true'>
				<div>
					<span>留言总数</span>
					<strong>{formatCount(state.metadata ? state.metadata.totalCommentCount + state.metadata.totalReplyCount : undefined)}</strong>
				</div>
				<div>
					<span>回复总数</span>
					<strong>{formatCount(state.metadata?.totalReplyCount)}</strong>
				</div>
				<div>
					<span>点赞反应</span>
					<strong>{formatCount(state.metadata?.reactionCount)}</strong>
				</div>
			</div>

			{state.status === 'loading' && (
				<div className='guestbook-loading' role='status' aria-label='正在载入 GitHub 留言'>
					<div />
					<div />
					<div />
				</div>
			)}

			{state.status === 'error' && (
				<div className='guestbook-error' role='alert'>
					<AlertCircle size={18} />
					<div>
						<strong>留言集暂时没有连上</strong>
						<p>{state.message}</p>
					</div>
					<div className='guestbook-error-actions'>
						{state.message?.includes('giscus App') && (
							<a className='guestbook-install' href={GISCUS_INSTALL_URL} target='_blank' rel='noopener noreferrer'>
								安装 giscus
							</a>
						)}
						<button type='button' className='guestbook-retry' onClick={retry}>
							重试
						</button>
					</div>
				</div>
			)}

			<div
				ref={hostRef}
				className={state.status === 'ready' ? 'giscus-host is-ready' : state.status === 'error' ? 'giscus-host is-error' : 'giscus-host'}
				data-attempt={attempt}
			/>

			<div className='guestbook-native-links'>
				<span>
					<Github size={14} /> GitHub 身份与数据均由 GitHub 管理
				</span>
				<a href={state.metadata?.url ?? 'https://github.com/17hwliao/17hwliao-blog/discussions'} target='_blank' rel='noopener noreferrer'>
					在 GitHub 查看原讨论
				</a>
			</div>
		</section>
	)
}
