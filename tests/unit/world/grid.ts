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
} from '@/world/logic/layout';
import { BUILD_PLOTS, LARGE_SLOT, LARGE_SLOTS, PLOT, SMALL_SLOT, SMALL_SLOTS, type Placed } from '@/world/logic/slots';

export type Cell = [number, number];
export const inRect = (r: Rect, x: number, z: number) => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1;
export const key = (x: number, z: number) => `${x},${z}`;

/** Cells covered by a footprint of size s centred on (cx, cz). */
export function footprintCells(cx: number, cz: number, s: { x: number; z: number }): Cell[] {
  const out: Cell[] = [];
  for (let x = Math.floor(cx - s.x / 2 + 1e-9); x < cx + s.x / 2 - 1e-9; x++)
    for (let z = Math.floor(cz - s.z / 2 + 1e-9); z < cz + s.z / 2 - 1e-9; z++) out.push([x, z]);
  return out;
}

export const ONE = { x: 1, z: 1 };

export function placedFootprint(p: Placed): Cell[] {
  if (p.kind === 'skill') return footprintCells(p.pos[0], p.pos[2], p.size === 'large' ? LARGE_SLOT : SMALL_SLOT);
  if (p.kind === 'project') return footprintCells(p.pos[0], p.pos[2], PLOT);
  return footprintCells(p.pos[0], p.pos[2], ONE);
}

/** Solid cells: slot and plot footprints plus the one-cell props. */
export function solidSet(placed: Placed[]): Set<string> {
  const s = new Set<string>();
  for (const c of LARGE_SLOTS) footprintCells(c[0], c[2], LARGE_SLOT).forEach(([x, z]) => s.add(key(x, z)));
  for (const c of SMALL_SLOTS) footprintCells(c[0], c[2], SMALL_SLOT).forEach(([x, z]) => s.add(key(x, z)));
  for (const c of BUILD_PLOTS) footprintCells(c[0], c[2], PLOT).forEach(([x, z]) => s.add(key(x, z)));
  for (const p of placed) if (p.kind === 'intro' || p.kind === 'signpost' || p.kind === 'contact') s.add(key(Math.floor(p.pos[0]), Math.floor(p.pos[2])));
  return s;
}

/** Ground height of a cell, or null when the cell is inside a building. */
export function heightAt(x: number, z: number): number | null {
  const stair = [...ROOFTOP_STAIRS, ...TOWER_STEPS].find((c) => c.x === x && c.z === z);
  if (stair) return stair.h;
  if (inRect(ROOFTOP_DECK, x, z)) return ROOFTOP_HEIGHT;
  if (inRect(TOWER_DECK, x, z)) return TOWER_HEIGHT;
  if (inRect(ROOFTOP_BODY, x, z) || inRect(TOWER_BODY, x, z)) return null;
  return 0;
}

export function walkable(x: number, z: number): boolean {
  return [...Object.values(TOWN.districts), ...TOWN.paths].some((r) => inRect(r, x, z));
}

const DIRS: Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Flood fill with solids, heights (|dh| <= 1), and an optional per-cell filter. */
export function flood(start: Cell, solid: Set<string>, pass: (x: number, z: number) => boolean = () => true): Set<string> {
  const ok = (x: number, z: number) => walkable(x, z) && !solid.has(key(x, z)) && heightAt(x, z) !== null && pass(x, z);
  const seen = new Set<string>();
  if (!ok(...start)) return seen;
  seen.add(key(...start));
  const stack: Cell[] = [start];
  while (stack.length) {
    const [x, z] = stack.pop()!;
    const h = heightAt(x, z)!;
    for (const [dx, dz] of DIRS) {
      const nx = x + dx;
      const nz = z + dz;
      if (seen.has(key(nx, nz)) || !ok(nx, nz)) continue;
      if (Math.abs(heightAt(nx, nz)! - h) > 1) continue;
      seen.add(key(nx, nz));
      stack.push([nx, nz]);
    }
  }
  return seen;
}

/** Cells with a fully free 2x2 block around them: a 2-wide passage. */
export function wideCells(solid: Set<string>): (x: number, z: number) => boolean {
  const free = (x: number, z: number) => walkable(x, z) && !solid.has(key(x, z)) && heightAt(x, z) !== null;
  return (x, z) =>
    [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([ox, oz]) =>
      [0, 1].every((a) => [0, 1].every((b) => free(x + ox + a, z + oz + b))),
    );
}

/** Edge-adjacent cells around a footprint that are not part of it. */
export function ringCells(cells: Cell[]): Cell[] {
  const own = new Set(cells.map(([x, z]) => key(x, z)));
  const out = new Map<string, Cell>();
  for (const [x, z] of cells)
    for (const [dx, dz] of DIRS) if (!own.has(key(x + dx, z + dz))) out.set(key(x + dx, z + dz), [x + dx, z + dz]);
  return [...out.values()];
}
