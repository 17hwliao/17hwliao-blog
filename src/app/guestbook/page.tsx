'use client'

import './guestbook.css'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Github, Mail, ShieldCheck } from 'lucide-react'
import { GiscusGuestbook } from '@/components/giscus-guestbook'
import { GUESTBOOK_DISCUSSIONS_URL, GUESTBOOK_REPOSITORY_URL } from '@/config/guestbook'
import { CARD_HOVER, play } from '@/lib/sound'
import { useButtonTick } from '@/hooks/use-button-tick'

export default function GuestbookPage() {
	const notes = useRef<HTMLElement>(null)
	useButtonTick(notes)
	useEffect(() => {
		document.documentElement.classList.add('guestbook-route')
		return () => document.documentElement.classList.remove('guestbook-route')
	}, [])

	return (
		<div className='guestbook-page'>
			<section data-ui-surface='hero' className='bento-card guestbook-hero'>
				<div>
					<span className='guestbook-kicker'>GUESTBOOK · 访客留言集</span>
					<h1>留下一句公开回响</h1>
					<p>登录 GitHub 后即可留言、回复和点赞。内容保存在本站仓库的公开 Discussions 中，刷新页面或换一台设备仍然可以看到。</p>
				</div>
				<div className='guestbook-hero-links'>
					<a
						href={GUESTBOOK_DISCUSSIONS_URL}
						target='_blank'
						rel='noopener noreferrer'
						className='guestbook-ext-btn'
						onMouseEnter={() => play(CARD_HOVER)}>
						GitHub 讨论区 <ArrowUpRight size={14} />
					</a>
					<a href='mailto:shiqihaowuliao@qq.com' className='guestbook-ext-btn' onMouseEnter={() => play(CARD_HOVER)}>
						<Mail size={14} /> 写封邮件
					</a>
				</div>
			</section>

			<section ref={notes} data-button-tick-scope className='guestbook-warm-notes' aria-label='站主与 Zenbot 暖场便签'>
				<article className='bento-card guestbook-note'><span className='guestbook-note-badge'>AUTHOR</span><h2>17hwliao · 站主置顶</h2><p>欢迎路过打卡！点个 Reaction，或留下今天想聊的一句话。这里的每一声回响，我都会认真看。</p><a href='#guestbook-conversation'>去留言 ↓</a></article>
				<article className='bento-card guestbook-note'><span className='guestbook-note-badge'>ZENBOT</span><h2>Zenbot · 19 分件小站向导</h2><p>才、才没有一直等你呢！看到底部漫步的小人了吗？点我聊聊，还能给我换 7 套配色。窄屏也可从向导入口找到我。</p><Link href='/assistant'>找 Zenbot 聊聊 →</Link></article>
				<article className='bento-card guestbook-note'><span className='guestbook-note-badge'>AUTHOR</span><h2>17hwliao · 项目与技术交流</h2><p>Zamap、Zenbot、AI Help Chat、zelife、Zenix……欢迎聊使用体验、技术实现，或者提一个让我眼前一亮的建议。</p><Link href='/projects'>看看正在做什么 →</Link></article>
				<article className='bento-card guestbook-note'><span className='guestbook-note-badge'>ZENBOT</span><h2>Zenbot · 小站探索指南</h2><p>试试 Ctrl + K 搜索，再找个舒服的节奏。想专注或发会儿呆？这两个地方留给你。</p><div><Link href='/clock'>STW 专注台 →</Link><Link href='/stw'>旋转地球 →</Link></div></article>
			</section>
			<div id='guestbook-conversation' className='guestbook-layout'>
				<GiscusGuestbook />

				<aside className='guestbook-aside' aria-label='留言集说明'>
					<section className='bento-card guestbook-side-card'>
						<Github size={19} />
						<h2>一次登录，长期可见</h2>
						<p>留言使用 GitHub 账号身份，不再要求访客填写一个无法核验的昵称。</p>
					</section>
					<section className='bento-card guestbook-side-card'>
						<ShieldCheck size={19} />
						<h2>数据保存在公开仓库</h2>
						<p>留言和 reactions 属于 GitHub Discussions，可直接在原讨论中审核、回复或移除。</p>
						<a href={GUESTBOOK_REPOSITORY_URL} target='_blank' rel='noopener noreferrer' onMouseEnter={() => play(CARD_HOVER)}>
							查看数据来源 <ArrowUpRight size={13} />
						</a>
					</section>
				</aside>
			</div>
		</div>
	)
}
