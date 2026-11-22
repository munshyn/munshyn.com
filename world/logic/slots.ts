import type { Content, Project, Skill } from '@/content/types';
import { TOWN, ROOFTOP_HEIGHT, TOWER_HEIGHT, TOWER_DECK } from './layout';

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

/** Four 6x5 shop plots along the north edge of the market. */
export const LARGE_SLOTS: Pos[] = [16, 22, 28, 34].map((x) => centre(x, 25, LARGE_SLOT));

/** 3x3 stalls on a 4-block pitch: two rows of eight, plus a four-stall pocket in the east. */
export const SMALL_SLOTS: Pos[] = [
  ...[31, 35].flatMap((z) => Array.from({ length: 8 }, (_, i) => centre(16 + i * 4, z, SMALL_SLOT))),
  ...[25, 28].flatMap((z) => [41, 45].map((x) => centre(x, z, SMALL_SLOT))),
];

/** 6x6 project plots in the Builds Yard. */
export const BUILD_PLOTS: Pos[] = [1, 7].flatMap((x) => [15, 22].map((z) => centre(x, z, PLOT)));

export function fillSlots(content: Content): { placed: Placed[]; warnings: string[] } {
  const placed: Placed[] = [];
  const warnings: string[] = [];

  const rooftop = TOWN.districts.rooftop;
  placed.push({ kind: 'intro', district: 'rooftop', pos: [22, ROOFTOP_HEIGHT, (rooftop.z0 + rooftop.z1) / 2 + 1.5] });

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
  } else if (core.length > LARGE_SLOTS.length) {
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
