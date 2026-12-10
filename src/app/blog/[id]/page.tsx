import { notFound } from 'next/navigation'
import { renderMarkdown } from '@/lib/markdown-renderer'
import { loadBlogStatic, loadPublishedBlogSlugs } from '@/lib/load-blog-static'
import BlogViewer from './blog-viewer'

type PageProps = {
	params: Promise<{ id: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
	return (await loadPublishedBlogSlugs()).map(id => ({ id }))
}

export async function generateMetadata({ params }: PageProps) {
	const { id } = await params
	try {
		const blog = await loadBlogStatic(id)
		const title = blog.config.title || blog.slug
		return {
			title: `${title} · 17hwliao`,
			description: blog.config.summary || title
		}
	} catch {
		return { title: '文章未找到 · 17hwliao' }
	}
}

export default async function Page({ params }: PageProps) {
	const { id } = await params
	let blog
	try {
		blog = await loadBlogStatic(id)
	} catch {
		notFound()
	}
	const rendered = await renderMarkdown(blog.markdown)

	return <BlogViewer slug={blog.slug} config={blog.config} html={rendered.html} toc={rendered.toc} cover={blog.cover} />
}
