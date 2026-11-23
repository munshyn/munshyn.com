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

/** Stable panel id for a placed item: skill name, project slug, or the kind itself. */
export function panelOf(p: Placed): { kind: Placed['kind']; key: string } {
  if (p.kind === 'skill') return { kind: 'skill', key: p.skill.name };
  if (p.kind === 'project') return { kind: 'project', key: p.project.slug };
  return { kind: p.kind, key: p.kind };
}
