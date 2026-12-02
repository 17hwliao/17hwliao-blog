import { motion } from 'motion/react'
import { BlogPreviewFrame } from '@/components/blog-preview'
import { useMarkdownRender } from '@/hooks/use-markdown-render'
import { useWriteData } from '../hooks/use-write-data'
import type { PublishForm } from '../types'
import { PageActions } from '@/components/page-actions'

type WritePreviewProps = {
	form: PublishForm
	coverPreviewUrl: string | null
	onClose: () => void
	slug?: string
}

export function WritePreview({ form, coverPreviewUrl, onClose, slug }: WritePreviewProps) {
	const previewData = useWriteData()
	const { content, toc, loading } = useMarkdownRender(previewData.markdown)
	return (
		<div>
			<div onClick={e => e.stopPropagation()}>
				{loading ? (
					<div className='text-secondary flex h-40 items-center justify-center text-sm'>渲染中...</div>
				) : (
					<BlogPreviewFrame
						content={content}
						toc={toc}
						title={previewData.title}
						tags={form.tags}
						date={previewData.date}
						summary={form.summary}
						cover={coverPreviewUrl || undefined}
						slug={slug}
					/>
				)}
			</div>
			<PageActions>
				<motion.button
					initial={{ opacity: 0, scale: 0.6 }}
					animate={{ opacity: 1, scale: 1 }}
					whileHover={{ scale: 1.05 }}
					whileTap={{ scale: 0.95 }}
					className='button-light'
					onClick={onClose}>
					关闭预览
				</motion.button>
			</PageActions>
		</div>
	)
}
