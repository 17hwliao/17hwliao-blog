'use client'

import dayjs from 'dayjs'
import { motion } from 'motion/react'
import { useRouter } from 'next/navigation'
import type { BlogConfig } from '@/app/blog/types'
import { BlogPreview } from '@/components/blog-preview'
import LiquidGrass from '@/components/liquid-grass'
import { PageActions } from '@/components/page-actions'
import type { TocItem } from '@/lib/markdown-renderer'

type BlogViewerProps = {
	slug: string
	config: BlogConfig
	html: string
	toc: TocItem[]
	cover?: string
}

export default function BlogViewer({ slug, config, html, toc, cover }: BlogViewerProps) {
	const router = useRouter()
	const title = config.title || slug
	const date = dayjs(config.date).format('YYYY年 M月 D日')
	const tags = config.tags || []

	return (
		<>
			<BlogPreview
				html={html}
				toc={toc}
				title={title}
				tags={tags}
				date={date}
				createdAt={config.createdAt || config.date}
				contentUpdatedAt={config.contentUpdatedAt}
				source={config.source}
				summary={config.summary}
				cover={cover}
				slug={slug}
			/>

			<PageActions>
				<motion.button
					initial={{ opacity: 0, scale: 0.6 }}
					animate={{ opacity: 1, scale: 1 }}
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					onClick={() => router.push(`/write/${slug}`)}
					className='button-light'>
					编辑
				</motion.button>
			</PageActions>

			{slug === 'liquid-grass' && <LiquidGrass />}
		</>
	)
}
