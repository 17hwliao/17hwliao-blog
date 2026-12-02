const { test } = require('node:test')
const assert = require('node:assert/strict')
const { loadSource } = require('./helpers/load-source.cjs')

test('reference Back returns home from collection pages in dev and trailing-slash exports', () => {
	const { referenceBackTarget } = loadSource()('src/lib/reference-back.ts')
	for (const path of ['/projects', '/projects/', '/blog', '/blog/', '/pictures', '/pictures/']) {
		assert.equal(referenceBackTarget(path), '/', path)
	}
})

test('reference Back returns from detail pages instead of reloading their parent', () => {
	const { referenceBackTarget } = loadSource()('src/lib/reference-back.ts')
	assert.equal(referenceBackTarget('/projects/trpc-agent-go'), '/projects')
	assert.equal(referenceBackTarget('/projects/trpc-agent-go/'), '/projects')
	assert.equal(referenceBackTarget('/blog/go-gmp-scheduler/'), '/blog')
	assert.equal(referenceBackTarget('/pictures/stories/'), '/pictures')
	assert.equal(referenceBackTarget('/write/go-gmp-scheduler/'), '/blog')
	assert.equal(referenceBackTarget('/clock/'), '/share')
})
