'use client'

import './guestbook.css'

import { useEffect } from 'react'
import { ArrowUpRight, Github, Mail, ShieldCheck } from 'lucide-react'
import { GiscusGuestbook } from '@/components/giscus-guestbook'
import { GUESTBOOK_DISCUSSIONS_URL, GUESTBOOK_REPOSITORY_URL } from '@/config/guestbook'
import { CARD_HOVER, play } from '@/lib/sound'

export default function GuestbookPage() {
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

			<div className='guestbook-layout'>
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
