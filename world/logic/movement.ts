/**
 * Pure cat movement maths. No React/three/rapier imports.
 * World plane is (x, z); y is up. See input.ts for the yaw convention.
 */
import { KILL_Y } from './layout'
import { screenDirToWorld, type MoveIntent } from './input'

/** Fixed camera yaw shared by the camera rig (Task 6) and movement. */
export const CAMERA_YAW = Math.PI / 4

/** blocks/s */
export const SPEED = { walk: 3.2, run: 5.5 }
export const HOP = { maxStep: 1.05, impulse: 6.6, probe: 0.6 }

/** Gravity for the cat's kinematic controller (blocks/s^2). World gravity only affects dynamic bodies. */
export const CAT_GRAVITY = -20

export const ARRIVE_DIST = 0.25
export const PROGRESS_DIST = 0.1
export const BLOCKED_MS = 700

export function velocityFor(intent: MoveIntent, pos: [number, number], yawRad: number): [number, number] {
  if (!intent) return [0, 0]
  if ('walkTo' in intent) {
    const dx = intent.walkTo[0] - pos[0]
    const dz = intent.walkTo[1] - pos[1]
    const d = Math.hypot(dx, dz)
    if (d <= ARRIVE_DIST) return [0, 0]
    return [(dx / d) * SPEED.walk, (dz / d) * SPEED.walk]
  }
  const mag = Math.min(1, Math.hypot(intent.dir[0], intent.dir[1]))
  if (mag === 0) return [0, 0]
  const [wx, wz] = screenDirToWorld(intent.dir, yawRad)
  const l = Math.hypot(wx, wz)
  const speed = (intent.run ? SPEED.run : SPEED.walk) * mag
  return [(wx / l) * speed, (wz / l) * speed]
}

/** True when the ground ahead is a hop-able step: 0.5 < rise <= HOP.maxStep (autostep handles curbs up to 0.5). */
export function shouldHop(groundAhead: number | null, footY: number, moving: boolean): boolean {
  if (!moving || groundAhead === null) return false
  const rise = groundAhead - footY
  return rise > 0.5 && rise <= HOP.maxStep
}

export type WalkTo = { target: [number, number]; startedAt: number; lastProgressAt: number; bestDist: number }

export function newWalkTo(target: [number, number], pos: [number, number], now: number): WalkTo {
  return { target, startedAt: now, lastProgressAt: now, bestDist: Math.hypot(target[0] - pos[0], target[1] - pos[1]) }
}

/** Mutates `w` (bestDist / lastProgressAt). Blocked when no 0.1-block progress for 700 ms. */
export function walkToStatus(w: WalkTo, pos: [number, number], now: number): 'walking' | 'arrived' | 'blocked' {
  const d = Math.hypot(w.target[0] - pos[0], w.target[1] - pos[1])
  if (d <= ARRIVE_DIST) return 'arrived'
  if (d < w.bestDist - PROGRESS_DIST) {
    w.bestDist = d
    w.lastProgressAt = now
  }
  return now - w.lastProgressAt >= BLOCKED_MS ? 'blocked' : 'walking'
}

export function needsRespawn(y: number): boolean {
  return y < KILL_Y
}
