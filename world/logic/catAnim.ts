/** Procedural cat animation: a tiny state machine plus a deterministic pose function. */

export type CatState = 'idle' | 'walk' | 'run' | 'hop' | 'sit' | 'sleep' | 'meow'

export const SIT_AFTER = 10
export const SLEEP_AFTER = 30
const RUN_SPEED = 4.4
const MOVE_SPEED = 0.2

export function nextCatState(
  _s: CatState,
  ev: { speed: number; grounded: boolean; idleFor: number; meow: boolean },
): CatState {
  if (ev.meow) return 'meow'
  if (!ev.grounded) return 'hop'
  if (ev.speed > RUN_SPEED) return 'run'
  if (ev.speed > MOVE_SPEED) return 'walk'
  if (ev.idleFor >= SLEEP_AFTER) return 'sleep'
  if (ev.idleFor >= SIT_AFTER) return 'sit'
  return 'idle'
}

export type Pose = { body: number; head: number; tail: number; legs: [number, number, number, number] }

/**
 * Rotations in radians (all within +-0.6). legs order: front-left, front-right, back-left, back-right.
 * `reduced` zeroes the ambient idle/sit/sleep/tail motion (prefers-reduced-motion); the static pose stays.
 */
export function pose(state: CatState, t: number, reduced = false): Pose {
  const k = reduced ? 0 : 1
  const sw = (hz: number, ph = 0) => Math.sin(t * Math.PI * 2 * hz + ph)
  switch (state) {
    case 'walk': {
      const s = sw(1.8) * 0.5
      return { body: sw(3.6) * 0.03, head: sw(3.6) * 0.05, tail: sw(1.2) * 0.3, legs: [s, -s, -s, s] }
    }
    case 'run': {
      const s = sw(3) * 0.6
      return { body: sw(6) * 0.08, head: -0.1, tail: 0.3 + sw(3) * 0.1, legs: [s, s * 0.8, -s, -s * 0.8] }
    }
    case 'hop':
      return { body: 0.2, head: 0.15, tail: 0.4, legs: [-0.5, -0.5, 0.5, 0.5] }
    case 'sit':
      return { body: 0.45, head: -0.2 + sw(0.25) * 0.05 * k, tail: sw(0.5) * 0.2 * k, legs: [0, 0, 0.5, 0.5] }
    case 'sleep':
      return { body: 0.05 + sw(0.3) * 0.02 * k, head: -0.5, tail: 0.1, legs: [0.1, 0.1, 0.1, 0.1] }
    case 'meow': {
      const o = Math.max(0, sw(2)) * 0.4
      return { body: 0, head: 0.2 + o, tail: sw(1) * 0.2 * k, legs: [0, 0, 0, 0] }
    }
    default:
      return { body: sw(0.4) * 0.02 * k, head: sw(0.4, 1) * 0.04 * k, tail: sw(0.6) * 0.25 * k, legs: [0, 0, 0, 0] }
  }
}
