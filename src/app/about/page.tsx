import initialData from './list.json'
import { renderMarkdown } from '@/lib/markdown-renderer'
import { AboutClient } from './about-client'
import type { AboutData } from './services/push-about'

export default async function AboutPage() {
	const data = initialData as AboutData
	const { html } = await renderMarkdown(data.content)
	return <AboutClient initialData={data} initialHtml={html} />
}
