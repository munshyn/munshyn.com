import { TOWN } from './layout'

/** The ?spawn= and ?fps= hooks exist only in dev and E2E builds. */
export function devHooksEnabled(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  e2e: string | undefined = process.env.NEXT_PUBLIC_E2E,
): boolean {
  return nodeEnv !== 'production' || e2e === '1'
}

export type DevParams = { spawn?: [number, number, number]; fps?: number; quality?: 'low' | 'high' }

const clampPos = (v: number, max: number) => Math.min(max - 0.5, Math.max(0.5, v))

/**
 * ?spawn=<districtId> or ?spawn=x,z (clamped onto the map) and ?fps=<n> (clamped to 1..240).
 * Anything malformed is ignored.
 */
export function parseDevParams(search: string, enabled: boolean = devHooksEnabled()): DevParams {
  if (!enabled) return {}
  const q = new URLSearchParams(search)
  const out: DevParams = {}
  const spawn = q.get('spawn') ?? ''
  if (Object.hasOwn(TOWN.spawn, spawn)) {
    out.spawn = [...TOWN.spawn[spawn as keyof typeof TOWN.spawn]]
  } else {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(spawn)
    if (m) {
      const x = Number(m[1])
      const z = Number(m[2])
      if (Number.isFinite(x) && Number.isFinite(z)) out.spawn = [clampPos(x, TOWN.size.x), 0, clampPos(z, TOWN.size.z)]
    }
  }
  const raw = q.get('fps')
  const fps = Number(raw)
  if (raw !== null && raw.trim() !== '' && Number.isFinite(fps)) out.fps = Math.min(240, Math.max(1, Math.round(fps)))
  const quality = q.get('quality')
  if (quality === 'low' || quality === 'high') out.quality = quality
  return out
}
