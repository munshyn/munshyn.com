'use client'

import { useEffect, type MutableRefObject, type RefObject } from 'react'
import { TOWN } from './logic/layout'
import { useGame } from './store'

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
    const timers: ReturnType<typeof setTimeout>[] = []
    const fadeEl = fadeRef.current
    const run = (d: NonNullable<ReturnType<typeof useGame.getState>['travelTo']>) => {
      busy = true
      const st = useGame.getState()
      const reduced = st.settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const fade = fadeRef.current
      const finish = () => {
        useGame.setState({ travelTo: null })
        busy = false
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
      if (st.travelTo && !busy) run(st.travelTo)
    })
    return () => {
      unsub()
      timers.forEach(clearTimeout)
      if (fadeEl) fadeEl.style.opacity = '0'
    }
  }, [teleportRef, fadeRef])
}
