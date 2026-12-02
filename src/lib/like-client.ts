export class LikeRequestError extends Error {
	readonly rateLimited: boolean

	constructor(message: string, options: { rateLimited?: boolean } = {}) {
		super(message)
		this.name = 'LikeRequestError'
		this.rateLimited = options.rateLimited ?? false
	}
}

export async function submitLike(endpoint: string, slug: string, fetchImpl: typeof fetch = fetch): Promise<number> {
	const response = await fetchImpl(`${endpoint}?slug=${encodeURIComponent(slug)}`, {
		method: 'POST',
		headers: { accept: 'application/json' }
	})
	const data = await response.json().catch(() => null)

	if (response.status === 429 || data?.reason === 'rate_limited') {
		throw new LikeRequestError('今天已经点过赞了，明天再来吧。', { rateLimited: true })
	}
	if (!response.ok) {
		throw new LikeRequestError('点赞失败，请稍后重试。')
	}
	if (!data || !Number.isSafeInteger(data.count) || data.count < 0) {
		throw new LikeRequestError('点赞服务返回了无效数据，请稍后重试。')
	}

	return data.count
}
