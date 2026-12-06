const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { loadSource } = require('./helpers/load-source.cjs')

const root = path.join(__dirname, '..')
const page = fs.readFileSync(path.join(root, 'src/app/guestbook/page.tsx'), 'utf8')
const component = fs.readFileSync(path.join(root, 'src/components/giscus-guestbook.tsx'), 'utf8')

test('guestbook no longer presents browser-local or seeded notes as shared data', () => {
	assert.doesNotMatch(page, /localStorage|SEED_NOTES|STORAGE_KEY|seed-/)
	assert.match(page, /GiscusGuestbook/)
	assert.match(page, /GitHub 讨论区/)
})

test('guestbook connects the verified giscus destination with reactions and metadata', () => {
	const { GUESTBOOK_CONFIG } = loadSource()('src/config/guestbook.ts')
	assert.equal(GUESTBOOK_CONFIG.repo, '17hwliao/17hwliao-blog')
	assert.equal(GUESTBOOK_CONFIG.repoId, 'R_kgDOVXdtvA')
	assert.equal(GUESTBOOK_CONFIG.category, 'General')
	assert.equal(GUESTBOOK_CONFIG.categoryId, 'DIC_kwDOVXdtvM4DMura')
	assert.match(component, /script\.dataset\.reactionsEnabled = '1'/)
	assert.match(component, /script\.dataset\.emitMetadata = '1'/)
	assert.match(component, /event\.origin !== 'https:\/\/giscus\.app'/)
	assert.match(component, /totalCommentCount \+ state\.metadata\.totalReplyCount/)
	assert.match(component, /reactionCount/)
	assert.match(component, /discussion not found/i)
	assert.match(component, /if \(\/discussion not found\/i\.test\(payload\.error\)\) \{\s*return/s)
})

test('guestbook distinguishes loading, failure, retry and shared counts', () => {
	assert.match(component, /status: 'loading' \| 'ready' \| 'error'/)
	assert.match(component, /留言集暂时无法连接 GitHub/)
	assert.match(component, /留言组件载入超时/)
	assert.match(component, /className='guestbook-retry'/)
	assert.match(component, /formatCount\(state\.metadata\?\.reactionCount\)/)
})
