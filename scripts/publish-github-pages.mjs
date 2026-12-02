import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { validatePagesOutput, writePagesTree } from './pages-publish.mjs'
import { pagesTarget } from './pages-config.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const previewRoot = path.join(root, '.local-preview')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true }).trim()

function main() {
	if (process.argv.length > 2) throw new Error('Usage: npm run publish:pages')
	if (git('status', '--porcelain')) throw new Error('Commit the intended source changes first; the working tree must be clean')
	if (git('branch', '--show-current') !== 'main') throw new Error('Publish only from main')
	const remote = git('remote', 'get-url', 'origin')
	if (!/github\.com[/:]17hwliao\/17hwliao-blog(?:\.git)?$/i.test(remote)) throw new Error('Unexpected publication repository')
	const source = git('rev-parse', 'HEAD')
	const remoteMain = git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0]
	if (source !== remoteMain) throw new Error('Push the source commit to origin/main before syncing Pages')
	const targetHead = git('ls-remote', pagesTarget.remote, `refs/heads/${pagesTarget.branch}`).split(/\s/)[0]
	let parent = null
	let prior = null
	if (targetHead) {
		git('fetch', '--no-tags', pagesTarget.remote, pagesTarget.branch)
		parent = git('rev-parse', 'FETCH_HEAD')
		// An existing target must be our managed static site, not unrelated source files.
		prior = JSON.parse(git('show', `${parent}:build-info.json`))
	}
	if (prior?.source === source && prior.basePath === pagesTarget.basePath) {
		console.log(`GitHub Pages already matches ${source}; no build or commit needed.`)
		return
	}
	execFileSync(process.execPath, [path.join(root, 'scripts/build-github-pages.mjs')], { cwd: root, stdio: 'inherit', windowsHide: true })
	const result = JSON.parse(fs.readFileSync(path.join(previewRoot, 'pages-output.json'), 'utf8'))
	const relative = path.relative(previewRoot, result.output)
	if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Build output must be inside .local-preview')
	const info = validatePagesOutput(result.output, source)
	if (git('status', '--porcelain') || git('rev-parse', 'HEAD') !== source) throw new Error('Source changed during build; publication stopped')
	const scratch = fs.mkdtempSync(path.join(previewRoot, 'pages-publish-'))
	const tree = writePagesTree(root, result.output, path.join(scratch, 'index'))
	const commit = git('commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', `Publish static blog from ${source.slice(0, 7)} (${info.articles} articles)`)
	const receipt = { source, parent, commit, repository: pagesTarget.repository, branch: pagesTarget.branch, articles: info.articles, output: result.output, pushed: false }
	const receiptFile = path.join(previewRoot, 'pages-publication.json')
	fs.writeFileSync(receiptFile, JSON.stringify(receipt, null, 2))
	// An ordinary fast-forward push rejects concurrent updates; never overwrite them.
	git('push', pagesTarget.remote, `${commit}:refs/heads/${pagesTarget.branch}`)
	receipt.pushed = true
	fs.writeFileSync(receiptFile, JSON.stringify(receipt, null, 2))
	console.log(JSON.stringify({ ...receipt, url: pagesTarget.siteUrl + '/' }, null, 2))
}

try { main() } catch (error) { console.error(error.message); process.exitCode = 1 }
