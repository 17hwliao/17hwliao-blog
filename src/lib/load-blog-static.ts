import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { BlogConfig, BlogIndexItem } from '@/app/blog/types'
import { assertBlogSlug } from './blog-slug'

export type StaticBlog = {
	slug: string
	config: BlogConfig
	markdown: string
	cover?: string
}

const blogsRoot = path.join(process.cwd(), 'public', 'blogs')

export async function loadPublishedBlogSlugs(): Promise<string[]> {
	const source = await readFile(path.join(blogsRoot, 'index.json'), 'utf8')
	const index: unknown = JSON.parse(source)
	if (!Array.isArray(index)) throw new Error('Blog index must be an array')

	return index
		.filter((item): item is BlogIndexItem => Boolean(item) && typeof item === 'object' && !Array.isArray(item) && !item.hidden)
		.map(item => {
			if (typeof item.slug !== 'string') throw new Error('Blog index contains an invalid slug')
			assertBlogSlug(item.slug)
			return item.slug
		})
}

export async function loadBlogStatic(slug: string): Promise<StaticBlog> {
	assertBlogSlug(slug)
	const directory = path.join(blogsRoot, slug)
	const [configSource, markdown] = await Promise.all([
		readFile(path.join(directory, 'config.json'), 'utf8'),
		readFile(path.join(directory, 'index.md'), 'utf8')
	])
	const config: unknown = JSON.parse(configSource)
	if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Invalid blog configuration')

	return {
		slug,
		config: config as BlogConfig,
		markdown,
		cover: (config as BlogConfig).cover
	}
}
