'use client'

import { useSyncExternalStore } from 'react'

/** Cat's projected screen position in CSS px (above its head), or null when unknown. Written by CatScreenProbe at 10 Hz. */
let pos: [number, number] | null = null
const subs = new Set<() => void>()

export function setCatScreen(p: [number, number] | null) {
  if (pos === p) return
  if (pos && p && pos[0] === p[0] && pos[1] === p[1]) return
  pos = p
  subs.forEach((s) => s())
}

export function useCatScreenPos(): [number, number] | null {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => void subs.delete(cb)
    },
    () => pos,
    () => null,
  )
}
