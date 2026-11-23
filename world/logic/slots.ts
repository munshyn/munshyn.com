import type { Content, Project, Skill } from '@/content/types';
import { TOWN, ROOFTOP_HEIGHT, ROOFTOP_DECK, TOWER_HEIGHT, TOWER_DECK } from './layout';

type Pos = [number, number, number];
export type Placed =
  | { kind: 'intro'; district: 'rooftop'; pos: Pos }
  | { kind: 'skill'; district: 'market'; pos: Pos; size: 'large' | 'small'; skill: Skill }
  | { kind: 'project'; district: 'builds'; pos: Pos; project: Project }
  | { kind: 'signpost'; district: 'plaza'; pos: Pos }
  | { kind: 'contact'; district: 'tower'; pos: Pos };

/** Footprints in blocks (x by z). Slot positions are footprint centres. */
export const LARGE_SLOT = { x: 6, z: 5 };
export const SMALL_SLOT = { x: 3, z: 3 };
export const PLOT = { x: 6, z: 6 };

const centre = (x0: number, z0: number, s: { x: number; z: number }): Pos => [x0 + s.x / 2, 0, z0 + s.z / 2];

/**
 * Four 6x5 shop plots along the north of the market, with a 2-wide gap (x 28 to 30)
 * as the north-south aisle. A 2-wide east-west aisle runs along z 24 to 26.
 */
export const LARGE_SLOTS: Pos[] = [16, 22, 30, 36].map((x) => centre(x, 26, LARGE_SLOT));

/**
 * 3x3 stalls on a 4-block pitch: two rows of eight with a 2-wide gap (x 27 to 29)
 * leading to the rooftop stair, plus a two-stall pocket in the east.
 */
export const STALL_COLS = [16, 20, 24, 29, 33, 37, 41, 45];
export const STALL_ROWS = [33, 37];
export const STALL_POCKET = { x: 43, zs: [26, 29] };
export const SMALL_SLOTS: Pos[] = [
  ...STALL_ROWS.flatMap((z) => STALL_COLS.map((x) => centre(x, z, SMALL_SLOT))),
  ...STALL_POCKET.zs.map((z) => centre(STALL_POCKET.x, z, SMALL_SLOT)),
];

/** x of the middle of the stair gap that splits each stall row (between the two columns that are not one pitch apart). */
export const STALL_STAIR_X = (() => {
  const i = STALL_COLS.findIndex((x, k) => k > 0 && x - STALL_COLS[k - 1] > SMALL_SLOT.x + 1);
  return (STALL_COLS[i - 1] + SMALL_SLOT.x + STALL_COLS[i]) / 2;
})();

/** 6x6 project plots in the Builds Yard (a 2-wide strip on the east side joins the path). */
export const BUILD_PLOTS: Pos[] = [1, 8].flatMap((x) => [15, 22].map((z) => centre(x, z, PLOT)));

export function fillSlots(content: Content): { placed: Placed[]; warnings: string[] } {
  const placed: Placed[] = [];
  const warnings: string[] = [];

  placed.push({
    kind: 'intro',
    district: 'rooftop',
    pos: [ROOFTOP_DECK.x0 + 2, ROOFTOP_HEIGHT, (ROOFTOP_DECK.z0 + ROOFTOP_DECK.z1) / 2],
  });

  const plaza = TOWN.districts.plaza;
  placed.push({ kind: 'signpost', district: 'plaza', pos: [(plaza.x0 + plaza.x1) / 2, 0, (plaza.z0 + plaza.z1) / 2] });

  placed.push({
    kind: 'contact',
    district: 'tower',
    pos: [(TOWER_DECK.x0 + TOWER_DECK.x1) / 2, TOWER_HEIGHT, (TOWER_DECK.z0 + TOWER_DECK.z1) / 2],
  });

  const core = content.skills.filter((s) => s.core);
  const rest = content.skills.filter((s) => !s.core);
  const total = LARGE_SLOTS.length + SMALL_SLOTS.length;
  if (content.skills.length > total) {
    warnings.push(`market: ${content.skills.length} skills but only ${total} slots`);
  }
  if (core.length > LARGE_SLOTS.length) {
    warnings.push(`market: ${core.length} core skills but only ${LARGE_SLOTS.length} large slots`);
  }
  core.slice(0, LARGE_SLOTS.length).forEach((skill: Skill, i) => {
    placed.push({ kind: 'skill', district: 'market', pos: LARGE_SLOTS[i], size: 'large', skill });
  });
  rest.slice(0, SMALL_SLOTS.length).forEach((skill: Skill, i) => {
    placed.push({ kind: 'skill', district: 'market', pos: SMALL_SLOTS[i], size: 'small', skill });
  });

  if (content.projects.length > BUILD_PLOTS.length) {
    warnings.push(`builds: ${content.projects.length} projects but only ${BUILD_PLOTS.length} plots`);
  }
  content.projects.slice(0, BUILD_PLOTS.length).forEach((project: Project, i) => {
    placed.push({ kind: 'project', district: 'builds', pos: BUILD_PLOTS[i], project });
  });

  return { placed, warnings };
}

/**
 * Where the cat stands to use an item. Shops are solid, so their prompt sits on the street in
 * front of the sign band (the south face); everything else is used from its own spot.
 */
export function interactPoint(p: Placed): Pos {
  if (p.kind === 'skill') {
    const s = p.size === 'large' ? LARGE_SLOT : SMALL_SLOT;
    return [p.pos[0], 0, p.pos[2] + s.z / 2 + 0.5];
  }
  return p.pos;
}

/** Closest placed item within `radius` blocks of `pos` (x, z); ties go to the lower index. */
export function nearestInteractable(pos: [number, number], placed: Placed[], radius = 1.6): Placed | null {
  let best: Placed | null = null;
  let bestD = Infinity;
  for (const p of placed) {
    const d = Math.hypot(p.pos[0] - pos[0], p.pos[2] - pos[1]);
    if (d <= radius && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}
