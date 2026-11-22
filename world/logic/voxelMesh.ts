import type { Voxel } from '@/lib/voxel/types';

/**
 * Coordinate mapping. lib/voxel has z up, three.js has y up:
 *   voxel (x, y, z), size s  ->  three box centre (x + s/2, z + s/2, y + s/2)
 * A unit voxel at (2, 0, 5) is therefore centred on (2.5, 5.5, 0.5). Town voxels use
 * x = layout x, y = layout z (ground plane), z = height, with the ground slab at z = -1.
 */

export type Batch = {
  color: string;
  glow: boolean;
  /** 16 floats (column-major 4x4) per instance */
  matrices: Float32Array;
  count: number;
  group?: string;
};

const SHADES = 8;

function hash(x: number, y: number, z: number, seed: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Scale a #rrggbb colour's brightness by a quantised offset in [-noise, noise] (8 steps). */
function shade(color: string, level: number, noise: number): string {
  const q = (level - (SHADES - 1) / 2) / ((SHADES - 1) / 2);
  const f = 1 + q * noise;
  const n = parseInt(color.slice(1, 7), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** One batch per (colour after noise, glow, group). Noise skips `flat` and glowing voxels. */
export function toBatches(voxels: Voxel[], opts: { noise?: number; seed?: number; group?: string } = {}): Batch[] {
  const noise = opts.noise ?? 0;
  const seed = opts.seed ?? 1;
  const map = new Map<string, { color: string; glow: boolean; data: number[] }>();
  for (const v of voxels) {
    const glow = !!v.glow;
    const color =
      noise > 0 && !v.flat && !glow && /^#[0-9a-f]{6}$/i.test(v.c)
        ? shade(v.c, Math.floor(hash(v.x, v.y, v.z, seed) * SHADES), noise)
        : v.c;
    const k = `${color}|${glow ? 1 : 0}`;
    let b = map.get(k);
    if (!b) map.set(k, (b = { color, glow, data: [] }));
    const s = v.s ?? 1;
    b.data.push(s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, v.x + s / 2, v.z + s / 2, v.y + s / 2, 1);
  }
  return [...map.values()].map((b) => ({
    color: b.color,
    glow: b.glow,
    matrices: new Float32Array(b.data),
    count: b.data.length / 16,
    group: opts.group,
  }));
}

/** Boxes in three.js space (y up), centre and half extents. */
export type BoxCollider = { center: [number, number, number]; half: [number, number, number] };

/**
 * Greedy merge of solid unit voxels (sub-size decorations are skipped): x-runs, extended
 * along voxel z (up), then along voxel y. Output is in three.js space.
 */
export function mergeColliders(voxels: Voxel[]): BoxCollider[] {
  const cells = new Set<string>();
  const list: [number, number, number][] = [];
  const k = (x: number, y: number, z: number) => `${x},${y},${z}`;
  for (const v of voxels) {
    if ((v.s ?? 1) < 1) continue;
    const x = Math.floor(v.x), y = Math.floor(v.y), z = Math.floor(v.z);
    if (cells.has(k(x, y, z))) continue;
    cells.add(k(x, y, z));
    list.push([x, y, z]);
  }
  list.sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[0] - b[0]);
  const used = new Set<string>();
  const free = (x: number, y: number, z: number) => cells.has(k(x, y, z)) && !used.has(k(x, y, z));
  const out: BoxCollider[] = [];
  for (const [x0, y0, z0] of list) {
    if (used.has(k(x0, y0, z0))) continue;
    let nx = 1;
    while (free(x0 + nx, y0, z0)) nx++;
    const rowFree = (y: number, z: number) => {
      for (let i = 0; i < nx; i++) if (!free(x0 + i, y, z)) return false;
      return true;
    };
    let nz = 1;
    while (rowFree(y0, z0 + nz)) nz++;
    const sliceFree = (y: number) => {
      for (let j = 0; j < nz; j++) if (!rowFree(y, z0 + j)) return false;
      return true;
    };
    let ny = 1;
    while (sliceFree(y0 + ny)) ny++;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) for (let l = 0; l < ny; l++) used.add(k(x0 + i, y0 + l, z0 + j));
    out.push({
      center: [x0 + nx / 2, z0 + nz / 2, y0 + ny / 2],
      half: [nx / 2, nz / 2, ny / 2],
    });
  }
  return out;
}
