'use client'

import { useEffect, type MutableRefObject, type RefObject } from 'react'
import { TOWN } from './logic/layout'
import { useGame } from './store'
import { reducedMotionNow } from './logic/motion'

export const FADE_MS = 250

/**
 * Fast travel: when the store's `travelTo` is set, fade to black over 250ms, teleport the cat to
 * the district spawn, fade back in, then clear `travelTo`. Instant (no fade) under reduced motion.
 */
export function useFastTravel(
  teleportRef: MutableRefObject<((p: [number, number, number]) => void) | null>,
  fadeRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    let busy = false
    // a request made during a fade is remembered (the store holds only the latest) and run from finish()
    let pending: NonNullable<ReturnType<typeof useGame.getState>['travelTo']> | null = null
    const timers: ReturnType<typeof setTimeout>[] = []
    const fadeEl = fadeRef.current
    const run = (d: NonNullable<ReturnType<typeof useGame.getState>['travelTo']>) => {
      busy = true
      const reduced = reducedMotionNow()
      const fade = fadeRef.current
      const finish = () => {
        busy = false
        const next = pending
        pending = null
        if (next) run(next)
        else useGame.setState({ travelTo: null })
      }
      if (reduced || !fade) {
        teleportRef.current?.(TOWN.spawn[d])
        finish()
        return
      }
      fade.style.transition = `opacity ${FADE_MS}ms linear`
      fade.style.opacity = '1'
      timers.push(
        setTimeout(() => {
          teleportRef.current?.(TOWN.spawn[d])
          fade.style.opacity = '0'
          timers.push(setTimeout(finish, FADE_MS))
        }, FADE_MS),
      )
    }
    const unsub = useGame.subscribe((st) => {
      if (!st.travelTo) return
      if (busy) pending = st.travelTo
      else run(st.travelTo)
    })
    return () => {
      unsub()
      timers.forEach(clearTimeout)
      if (fadeEl) fadeEl.style.opacity = '0'
    }
  }, [teleportRef, fadeRef])
}
