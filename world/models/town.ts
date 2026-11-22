import { add, box, type Voxel } from '@/lib/voxel/types';
import {
  TOWN,
  ROOFTOP_BODY,
  ROOFTOP_DECK,
  ROOFTOP_HEIGHT,
  ROOFTOP_STAIRS,
  TOWER_BODY,
  TOWER_DECK,
  TOWER_HEIGHT,
  TOWER_STEPS,
  type Rect,
} from '../logic/layout';
import { DISTRICTS, type DistrictId } from '../logic/districts';
import type { Placed } from '../logic/slots';
import { toBatches, type Batch } from '../logic/voxelMesh';
import { lamp, signGroup, signVoxels, uniq } from './signs';

/**
 * The town in lib/voxel coordinates: x = layout x, y = layout z, z = height. The ground slab is a
 * single layer at z = -1, so a cat standing on the street has its feet at height 0.
 */

const GRASS = ['#6E9A3E', '#7BA847'];
const STONE = ['#5D5868', '#686373'];
const PLAZA = ['#8E8AA0', '#7E7A8C'];
const DIRT = ['#8A6A4A', '#7C5E41'];
const inRect = (r: Rect, x: number, y: number) => x >= r.x0 && x < r.x1 && y >= r.z0 && y < r.z1;
const walkableCell = (x: number, y: number) =>
  Object.values(TOWN.districts).some((r) => inRect(r, x, y)) || TOWN.paths.some((r) => inRect(r, x, y));

function hash(x: number, y: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mix(a: string, b: string, t: number): string {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [pa, pb] = [p(a), p(b)];
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** Ground slab. Only the grass takes colour noise (flat is false there); the rest is flat. */
function ground(): Voxel[] {
  const out: Voxel[] = [];
  const phase3 = DISTRICTS.filter((d) => d.phase === 3);
  for (let x = 0; x < TOWN.size.x; x++)
    for (let y = 0; y < TOWN.size.z; y++) {
      const chk = (x + y) % 2;
      const d = (Object.keys(TOWN.districts) as DistrictId[]).find((id) => inRect(TOWN.districts[id], x, y));
      const paved = STONE[(x + y) % 3 ? 0 : 1];
      let c: string | null = null;
      if (TOWN.paths.some((r) => inRect(r, x, y))) c = paved;
      else if (d === 'plaza') c = PLAZA[chk];
      else if (d === 'market' || d === 'rooftop') c = paved;
      else if (d === 'builds') c = DIRT[chk];
      else if (d === 'tower') c = STONE[y >= 10 ? chk : 0];
      else if (d) c = mix(STONE[chk], phase3.find((p) => p.id === d)!.color, 0.28);
      out.push(c ? { x, y, z: -1, c, flat: true } : { x, y, z: -1, c: GRASS[(x * 3 + y) % 4 ? 0 : 1] });
    }
  return out;
}

const stairAt = (list: { x: number; z: number; h: number }[], x: number, y: number) => list.find((s) => s.x === x && s.z === y);

function towerBody(): Voxel[] {
  const a: Voxel[] = [];
  const top = TOWER_HEIGHT - 1;
  for (let x = TOWER_BODY.x0; x < TOWER_BODY.x1; x++)
    for (let y = TOWER_BODY.z0; y < TOWER_BODY.z1; y++) {
      const step = stairAt(TOWER_STEPS, x, y);
      const deck = inRect(TOWER_DECK, x, y);
      const h = step ? step.h - 1 : top;
      for (let z = 0; z <= h; z++) {
        let c = (x + y + z) % 4 === 0 ? '#453873' : '#3C2F63';
        if (z === h) c = step ? (x + y) % 2 ? '#C9A36A' : '#A87B4F' : deck ? STONE[(x + y) % 2] : '#5A4A8A';
        a.push({ x, y, z, c, flat: true });
      }
    }
  // lit windows on the south face, either side of the stair column
  for (const x of [21, 22, 26, 27]) for (const z of [2, 3]) add(a, x, TOWER_BODY.z1 - 1, z, '#FFD34E', { glow: true });
  return uniq(a);
}

function rooftopBody(): Voxel[] {
  const a: Voxel[] = [];
  const top = ROOFTOP_HEIGHT - 1;
  for (let x = ROOFTOP_BODY.x0; x < ROOFTOP_BODY.x1; x++)
    for (let y = ROOFTOP_BODY.z0; y < ROOFTOP_BODY.z1; y++) {
      const step = stairAt(ROOFTOP_STAIRS, x, y);
      const deck = inRect(ROOFTOP_DECK, x, y);
      const h = step ? step.h - 1 : top;
      for (let z = 0; z <= h; z++) {
        let c = (x + y + z) % 4 === 0 ? '#B8925A' : '#C9A36A';
        if (z === h) c = step ? '#A87B4F' : deck ? ['#7E7A8C', '#6E6A79'][(x + y) % 2] : '#C9A36A';
        a.push({ x, y, z, c, flat: true });
      }
    }
  return a;
}

/** Lamps along the paths and trees on the grass between districts, always off walkable cells. */
function scenery(taken: Set<string>): Voxel[] {
  const out: Voxel[] = [];
  const free = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < TOWN.size.x && y < TOWN.size.z && !walkableCell(x, y) && !taken.has(`${x},${y}`);
  for (const r of TOWN.paths)
    for (let i = 0; i < 2; i++) {
      const horizontal = r.x1 - r.x0 > r.z1 - r.z0;
      const mid = horizontal ? Math.floor((r.x0 + r.x1) / 2) : Math.floor((r.z0 + r.z1) / 2);
      const [x, y] = horizontal ? [mid, i ? r.z1 : r.z0 - 1] : [i ? r.x1 : r.x0 - 1, mid];
      if (free(x, y)) {
        taken.add(`${x},${y}`);
        out.push(...lamp(x, y, 0));
      }
    }
  for (let x = 1; x < TOWN.size.x - 1; x++)
    for (let y = 1; y < TOWN.size.z - 1; y++) {
      if (hash(x, y) > 0.14) continue;
      let ok = true;
      for (let dx = -1; dx <= 1 && ok; dx++)
        for (let dy = -1; dy <= 1; dy++) if (!free(x + dx, y + dy) || walkableCell(x + dx, y + dy)) ok = false;
      if (!ok) continue;
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) taken.add(`${x + dx},${y + dy}`);
      box(out, x, y, 0, 1, 1, 2, '#7A5434');
      box(out, x - 1, y - 1, 2, 3, 3, 1, hash(y, x) > 0.5 ? '#4F7A2C' : '#3F6A24');
      add(out, x, y, 3, '#5C8A34');
    }
  return out.map((v) => ({ ...v, flat: true }));
}

export type TownParts = { ground: Voxel[]; rest: Voxel[]; groups: Record<string, Voxel[]> };

export function townParts(placed: Placed[]): TownParts {
  const groups: Record<string, Voxel[]> = {
    'building:tower': towerBody(),
    'building:rooftop': rooftopBody(),
  };
  const rest: Voxel[] = [];
  for (const p of placed) {
    const g = signGroup(p);
    const v = signVoxels(p);
    if (g) (groups[g] ??= []).push(...v);
    else rest.push(...v);
  }
  const taken = new Set<string>();
  rest.push(...scenery(taken));
  return { ground: ground(), rest, groups };
}

export function townVoxels(placed: Placed[]): { voxels: Voxel[]; groups: Record<string, Voxel[]> } {
  const { ground: g, rest, groups } = townParts(placed);
  return { voxels: [...g, ...rest, ...Object.values(groups).flat()], groups };
}

/** Everything the scene draws: grass with colour noise, shared props, and one batch set per building. */
export function partsToBatches({ ground: g, rest, groups }: TownParts): Batch[] {
  return [
    ...toBatches(g, { noise: 0.07, seed: 7 }),
    ...toBatches(rest),
    ...Object.entries(groups).flatMap(([id, v]) => toBatches(v, { group: id })),
  ];
}

export const townBatches = (placed: Placed[]): Batch[] => partsToBatches(townParts(placed));
