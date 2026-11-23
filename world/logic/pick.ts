import type { Placed } from './slots';

/** A tap that hit a wall: stand `by` blocks short of it, toward the cat (horizontal only). */
export function pulledBack(hit: [number, number], cat: [number, number], by: number): [number, number] {
  const dx = cat[0] - hit[0];
  const dz = cat[1] - hit[1];
  const l = Math.hypot(dx, dz);
  if (l < 1e-6) return [hit[0], hit[1]];
  const k = Math.min(by, l) / l;
  return [hit[0] + dx * k, hit[1] + dz * k];
}

/** A surface hit more than this above the cat's level (a hop is 1 block) counts as a wall. */
export const WALL_ABOVE = 1.05;

/**
 * Where a tap that first hit town geometry should send the cat: a wall or prop taller than a hop
 * above the cat's level -> walk up to it (pulled back, never through it); anything within reach
 * (a step, a kerb, a lower street) -> walk to the very point that was tapped, not to its
 * projection onto the cat's own level.
 */
export function surfaceTarget(point: { x: number; y: number; z: number }, level: number, cat: [number, number]): [number, number] {
  if (point.y > level + WALL_ABOVE) return pulledBack([point.x, point.z], cat, 0.6);
  return [point.x, point.z];
}

/** Stable panel id for a placed item: skill name, project slug, or the kind itself. */
export function panelOf(p: Placed): { kind: Placed['kind']; key: string } {
  if (p.kind === 'skill') return { kind: 'skill', key: p.skill.name };
  if (p.kind === 'project') return { kind: 'project', key: p.project.slug };
  return { kind: p.kind, key: p.kind };
}
