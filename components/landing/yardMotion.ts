import type { ViewBox } from '@/lib/voxel/iso-svg';

/**
 * Leg lift keyframes for a walking cat: one stop per percent, legs up on alternating percents only
 * inside the walk windows (0-35% out, 50-85% back). `phase` 1 lifts the opposite pair.
 */
export function legKeyframes(name: string, phase: 0 | 1): string {
  let s = `@keyframes ${name}{`;
  for (let p = 0; p <= 100; p++) {
    const walking = p < 35 || (p >= 50 && p < 85);
    s += `${p}%{transform:translateY(${walking && (p + phase) % 2 === 0 ? -3 : 0}px)}`;
  }
  return `${s}}`;
}

const pct = (n: number) => `${n.toFixed(3)}%`;

/** A lane's travel in voxels as a translate in percentages of the scene box. */
export function laneOffset(travel: number, vb: ViewBox, unit = 14): { sx: string; sy: string } {
  return { sx: pct(((travel * unit) / vb.w) * 100), sy: pct(((travel * unit) / 2 / vb.h) * 100) };
}

/** Where a voxel point lands in the scene box, as left/top percentages. */
export function projectPct(x: number, y: number, z: number, vb: ViewBox, unit = 14): { left: string; top: string } {
  const px = (x - y) * unit;
  const py = ((x + y) * unit) / 2 - z * unit;
  return { left: pct(((px - vb.x) / vb.w) * 100), top: pct(((py - vb.y) / vb.h) * 100) };
}
