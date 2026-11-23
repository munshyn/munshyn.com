import { useSyncExternalStore } from 'react'
import { useGame } from '../store'

const QUERY = '(prefers-reduced-motion: reduce)'
let mq: MediaQueryList | null = null
const media = () => (mq ??= typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(QUERY) : null)

/** Imperative read for useFrame loops: the in-game setting OR the OS preference. */
export function reducedMotionNow(): boolean {
  return useGame.getState().settings.reducedMotion || !!media()?.matches
}

function subscribe(cb: () => void) {
  const m = media()
  m?.addEventListener('change', cb)
  const unsub = useGame.subscribe((s, p) => {
    if (s.settings.reducedMotion !== p.settings.reducedMotion) cb()
  })
  return () => {
    m?.removeEventListener('change', cb)
    unsub()
  }
}

/** Reactive version for DOM components. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, reducedMotionNow, () => false)
}
