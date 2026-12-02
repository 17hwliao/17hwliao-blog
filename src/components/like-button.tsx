import { useCallback, useEffect, useRef, useState } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'motion/react'
import { Heart } from 'lucide-react'
import clsx from 'clsx'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { BLOG_SLUG_KEY } from '@/consts'
import { LikeRequestError, submitLike } from '@/lib/like-client'

type LikeButtonProps = {
	slug?: string
	className?: string
	delay?: number
}

const ENDPOINT = process.env.NEXT_PUBLIC_LIKE_ENDPOINT || ''

export default function LikeButton({ slug = 'home', delay, className }: LikeButtonProps) {
	slug = BLOG_SLUG_KEY + slug
	const [liked, setLiked] = useState(false)
	const [show, setShow] = useState(false)
	const [justLiked, setJustLiked] = useState(false)
	const [isPending, setIsPending] = useState(false)
	const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([])
	const particleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		const timer = setTimeout(() => setShow(true), delay || 1000)
		return () => clearTimeout(timer)
	}, [delay])

	useEffect(() => {
		if (!justLiked) return
		const timer = setTimeout(() => setJustLiked(false), 600)
		return () => clearTimeout(timer)
	}, [justLiked])

	useEffect(
		() => () => {
			if (particleTimer.current) clearTimeout(particleTimer.current)
		},
		[]
	)

	const fetcher = useCallback(async (url: string): Promise<number | null> => {
		const response = await fetch(url, { method: 'GET', cache: 'no-store' })
		if (!response.ok) return null
		const data = await response.json().catch(() => null)
		return Number.isSafeInteger(data?.count) && data.count >= 0 ? data.count : null
	}, [])

	const { data: fetchedCount, mutate } = useSWR(ENDPOINT && slug ? `${ENDPOINT}?slug=${encodeURIComponent(slug)}` : null, fetcher, {
		revalidateOnFocus: false,
		dedupingInterval: 1000 * 10
	})

	const handleLike = useCallback(async () => {
		if (!ENDPOINT || !slug || isPending || liked) return
		setIsPending(true)

		try {
			const count = await submitLike(ENDPOINT, slug)
			setLiked(true)
			setJustLiked(true)
			setParticles(
				Array.from({ length: 6 }, (_, index) => ({
					id: Date.now() + index,
					x: Math.random() * 60 - 30,
					y: Math.random() * 60 - 30
				}))
			)
			if (particleTimer.current) clearTimeout(particleTimer.current)
			particleTimer.current = setTimeout(() => setParticles([]), 1000)
			await mutate(count, { revalidate: false })
		} catch (cause) {
			const rateLimited = cause instanceof LikeRequestError && cause.rateLimited
			const message = cause instanceof LikeRequestError ? cause.message : '网络连接失败，请稍后重试。'
			toast.error(rateLimited ? '今天已经点过赞啦' : '点赞未完成', { description: message })
		} finally {
			setIsPending(false)
		}
	}, [isPending, liked, mutate, slug])

	const count = typeof fetchedCount === 'number' ? fetchedCount : null

	if (show && ENDPOINT)
		return (
			<motion.button
				type='button'
				initial={{ opacity: 0, scale: 0.6 }}
				animate={{ opacity: 1, scale: 1 }}
				whileHover={isPending || liked ? undefined : { scale: 1.05 }}
				whileTap={isPending || liked ? undefined : { scale: 0.95 }}
				aria-label={isPending ? '正在点赞' : liked ? '已点赞' : '点赞这篇文章'}
				aria-busy={isPending}
				aria-pressed={liked}
				disabled={isPending || liked}
				onClick={handleLike}
				className={clsx('card heartbeat-container relative overflow-visible rounded-full p-3 disabled:cursor-not-allowed disabled:opacity-70', className)}>
				<AnimatePresence>
					{particles.map(particle => (
						<motion.div
							key={particle.id}
							className='pointer-events-none absolute inset-0 flex items-center justify-center'
							initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
							animate={{
								opacity: [1, 1, 0],
								scale: [0, 1.2, 0.8],
								x: particle.x,
								y: particle.y
							}}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.8, ease: 'easeOut' }}>
							<Heart className='fill-rose-400 text-rose-400' size={12} />
						</motion.div>
					))}
				</AnimatePresence>

				{typeof count === 'number' && (
					<motion.span
						initial={{ scale: 0.4 }}
						animate={{ scale: 1 }}
						className={cn(
							'absolute -top-2 left-9 min-w-6 rounded-full px-1.5 py-1 text-center text-xs text-white tabular-nums',
							liked ? 'bg-rose-400' : 'bg-gray-300'
						)}>
						{count}
					</motion.span>
				)}
				<motion.div animate={justLiked ? { scale: [1, 1.4, 1], rotate: [0, -10, 10, 0] } : {}} transition={{ duration: 0.6, ease: 'easeOut' }}>
					<Heart className={clsx('heartbeat', liked ? 'fill-rose-400 text-rose-400' : 'fill-rose-200 text-rose-200')} size={28} />
				</motion.div>
			</motion.button>
		)
}
