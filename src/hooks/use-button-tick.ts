'use client'

import { useEffect, type RefObject } from 'react'
import { CARD_HOVER, play } from '@/lib/sound'

/** Scoped delegation also covers keyboard-generated clicks and touch activation. */
export function useButtonTick(ref: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const root = ref.current
		if (!root) return
		const played = new WeakMap<Element, number>()
		const tick = (event: Event) => {
			if (document.hidden) return
			const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button,a') : null
			if (!target || !root.contains(target) || target.matches(':disabled,[aria-disabled=true]') || target.closest('[inert]')) return
			if (event.type === 'pointerover') {
				if ((event as PointerEvent).pointerType !== 'mouse' || !navigator.userActivation?.hasBeenActive) return
				const from = (event as PointerEvent).relatedTarget
				if (from instanceof Node && target.contains(from)) return
			}
			const now = performance.now()
			if (now - (played.get(target) ?? -Infinity) < 90) return
			played.set(target, now)
			play(CARD_HOVER)
		}
		root.addEventListener('pointerover', tick)
		root.addEventListener('click', tick)
		return () => { root.removeEventListener('pointerover', tick); root.removeEventListener('click', tick) }
	}, [ref])
}
