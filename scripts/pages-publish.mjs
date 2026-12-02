import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pagesTarget } from './pages-config.mjs'

export function validatePagesOutput(output, source, expectedBasePath = pagesTarget.basePath) {
	const read = relative => fs.readFileSync(path.join(output, relative), 'utf8')
	const info = JSON.parse(read('build-info.json'))
	if (info.source !== source || info.basePath !== expectedBasePath) throw new Error('Static output does not match the intended source commit and base path')
	for (const file of ['index.html', '.nojekyll']) read(file)
	const posts = JSON.parse(read('blogs/index.json')).filter(post => !post.hidden)
	if (!posts.length || posts.length !== info.articles) throw new Error('Static article index is incomplete')
	for (const post of posts) {
		if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(post.slug)) throw new Error('Invalid article slug in static output')
		const html = read(`blog/${post.slug}/index.html`)
		const config = JSON.parse(read(`blogs/${post.slug}/config.json`))
		const title = config.title || post.title
		if (!title || !html.includes(title) || html.includes('>加载中...</div>') || html.includes('>渲染中...</div>')) {
			throw new Error(`Static article was not prerendered: ${post.slug}`)
		}
		const markdown = read(`blogs/${post.slug}/index.md`)
		for (const match of markdown.matchAll(/!\[[^\]]*\]\((\/[^)\s]+)\)/g)) {
			if (match[1].startsWith('//')) throw new Error('Unexpected protocol-relative article image')
			const url = new URL(match[1], pagesTarget.siteUrl)
			if (info.basePath && !url.pathname.startsWith(info.basePath + '/')) throw new Error('Article image has an unexpected base path')
			const relative = decodeURIComponent(url.pathname).slice(info.basePath.length + 1)
			const filename = path.resolve(output, relative)
			if (!filename.startsWith(path.resolve(output) + path.sep) || !fs.existsSync(filename)) throw new Error(`Missing static article image: ${post.slug}`)
		}
	}
	return info
}

// Use a separate index: never switch branches or change the source checkout's staging area.
export function writePagesTree(repository, output, indexFile) {
	const gitDir = execFileSync('git', ['rev-parse', '--absolute-git-dir'], { cwd: repository, encoding: 'utf8', windowsHide: true }).trim()
	const options = { cwd: output, encoding: 'utf8', windowsHide: true, env: { ...process.env, GIT_INDEX_FILE: indexFile } }
	const args = ['-c', 'core.autocrlf=false', '--git-dir', gitDir, '--work-tree', output]
	execFileSync('git', [...args, 'add', '--all', '--force', '--', '.'], options)
	return execFileSync('git', [...args, 'write-tree'], options).trim()
}
