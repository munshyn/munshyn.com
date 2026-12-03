import { isoBounds, type ViewBox } from '../iso-svg';
import { add, box, type Voxel } from '../types';
import { DEFAULT_COAT, catModel } from './cat';

import type { CatCoat } from '@/content/types';

/** The cat yard: x runs along the yard, y is depth (0 is the back). */
export type YardLayers = { base: Voxel[]; back: Voxel[]; front: Voxel[]; yarn: Voxel[]; lamps: Voxel[] };

export type Lane = { x: number; y: number; z: number; travel: number; dur: number; delay: number };

export const YARD_FRONT_LANE: Lane = { x: 4, y: 11, z: 1, travel: 22, dur: 40, delay: -2 };
export const YARD_MID_LANE: Lane = { x: 20, y: 5, z: 1, travel: -10, dur: 47, delay: -20 };
/** The napping cat's origin, on the cat tree bed. */
export const YARD_PERCH = { x: 3, y: 1, z: 10 };

const W = 44;
const D = 14;
const CARPET = '#D9C3A0';
const SISAL = '#C8A46A';
const SISAL2 = '#B08B52';
const BOX = '#C9955A';

const deckColor = (x: number) => (x % 3 === 0 ? '#93673F' : '#A87B4F');

/**
 * Lawn with a wooden deck. `tile` 2 lays 2x2x2 blocks sunk one unit (z -1..1) so the top stays at z = 1,
 * which keeps the markup small; the colour is picked per tile from its origin, so it still reads as a checker.
 */
function grass(arr: Voxel[], w: number, d: number, deckX: number, deckW: number, deckD: number, tile: 1 | 2 = 1): void {
  for (let x = 0; x < w; x += tile)
    for (let y = 0; y < d; y += tile) {
      const onDeck = x >= deckX && x < deckX + deckW && y < deckD;
      const k = x / tile;
      const j = y / tile;
      add(
        arr,
        x,
        y,
        1 - tile,
        onDeck ? deckColor(k) : (k * 7 + j * 3) % 5 === 0 ? '#5F8A35' : (k + j) % 2 ? '#6E9A3E' : '#679339',
        tile === 1 ? {} : { s: tile },
      );
    }
}

function catTree(arr: Voxel[]): void {
  box(arr, 2, 1, 1, 4, 4, 1, CARPET); // base
  for (let z = 2; z < 9; z++) add(arr, 4, 2, z, z % 2 ? SISAL : SISAL2); // trunk
  box(arr, 3, 1, 5, 3, 3, 1, CARPET); // mid platform
  box(arr, 2, 0, 9, 10, 4, 1, CARPET); // top bed
  for (let x = 2; x < 12; x++) add(arr, x, 0, 10, '#C4AC86'); // back rim of the bed
  for (let z = 2; z < 9; z++) add(arr, 10, 2, z, z % 2 ? SISAL2 : SISAL); // second trunk
  add(arr, 11, 3, 4, '#C2553C'); // dangling toy
}

function boxStack(arr: Voxel[], x0: number): void {
  box(arr, x0, 1, 1, 4, 4, 3, BOX);
  box(arr, x0 + 1, 1, 4, 3, 3, 2, '#B98447');
  for (let x = x0; x < x0 + 4; x++) add(arr, x, 4, 2, '#A8763C', { flat: true }); // tape line
}

function yarnBall(x: number, y: number): Voxel[] {
  const v = box([], x, y, 1, 2, 2, 2, '#C2553C');
  v.forEach((q, i) => {
    if (i % 3 === 0) q.c = '#D9705A';
  });
  return v;
}

export function yardScene(): YardLayers {
  const base: Voxel[] = [];
  grass(base, W, D, 1, 12, 6, 2);
  // grass tufts, kept off both lanes (front y 11..13, mid y 5..7) and off even/even cells,
  // where a tuft would sit on a 2x2 tile's origin and hide that tile's top face
  for (const [x, y] of [[14, 9], [15, 9], [15, 10], [36, 13], [43, 6], [15, 0], [27, 0], [28, 1], [43, 1]])
    add(base, x, y, 1, '#4F7A2C');

  const back: Voxel[] = [];
  catTree(back);
  boxStack(back, 17);
  box(back, 37, 1, 1, 5, 3, 1, '#B5523B'); // cushion
  for (const [x, y] of [[37, 1], [41, 1], [37, 3], [41, 3]]) add(back, x, y, 2, '#C96A50');

  const front: Voxel[] = [];
  // open cardboard box: walls only
  for (let x = 29; x < 34; x++)
    for (let y = 6; y < 10; y++) {
      const wall = x === 29 || x === 33 || y === 6 || y === 9;
      add(front, x, y, 1, BOX);
      if (wall) {
        add(front, x, y, 2, BOX);
        add(front, x, y, 3, y === 9 ? '#D7A66A' : '#B98447');
      }
    }
  box(front, 36, 7, 1, 1, 1, 5, SISAL); // scratching post
  box(front, 35, 6, 1, 3, 3, 1, CARPET);
  add(front, 36, 7, 6, CARPET);
  box(front, 40, 8, 1, 2, 2, 1, '#8CA0A4'); // food bowl
  add(front, 40, 8, 2, '#D9A86B');
  add(front, 41, 9, 2, '#C08F55');

  const yarn = yarnBall(24, 8).map((v) => ({ ...v, cls: 'yarn' }));
  box(yarn, 9, 9, 1, 1, 1, 1, '#3FB8C9'); // teal yarn, stays put

  const lamps: Voxel[] = [];
  for (const x of [0, 43]) {
    box(lamps, x, 13, 1, 1, 1, 6, '#7A5434');
    add(lamps, x, 13, 7, '#FFD34E', { glow: true, cls: 'vox-lantern' });
  }
  return { base, back, front, yarn, lamps };
}

/** One viewBox for every layer, both cat facings at both ends of each lane, and 30 units of headroom for name tags. */
export function yardViewBox(): ViewBox {
  const s = yardScene();
  const all: Voxel[] = [...s.base, ...s.back, ...s.front, ...s.yarn, ...s.lamps];
  all.push(...catModel(YARD_PERCH, 1, undefined, { sleeping: true, parts: true }));
  for (const lane of [YARD_FRONT_LANE, YARD_MID_LANE])
    for (const x of [lane.x, lane.x + lane.travel])
      for (const facing of ['east', 'west'] as const)
        all.push(...catModel({ x, y: lane.y, z: lane.z }, 1, undefined, { facing, parts: true }));
  const b = isoBounds(all, 14, 0);
  const pad = 10;
  return { x: b.x - pad, y: b.y - 30 - pad, w: b.w + pad * 2, h: b.h + 30 + pad * 2 };
}

/**
 * The whole yard as one still picture, for the link-preview image: every layer plus the first cat
 * standing halfway along the front lane. The iso renderer depth-sorts, so one list draws correctly.
 */
export function yardStill(coat: CatCoat = DEFAULT_COAT): Voxel[] {
  const s = yardScene();
  const lane = YARD_FRONT_LANE;
  const cat = catModel({ x: lane.x + Math.round(lane.travel / 2), y: lane.y, z: lane.z }, 1, coat);
  return [...s.base, ...s.back, ...s.front, ...s.yarn, ...s.lamps, ...cat];
}

/** A sleeping cat on a 10x4 cushion slab. */
export function catNap(coat: CatCoat = DEFAULT_COAT): Voxel[] {
  const v: Voxel[] = [];
  box(v, 0, 0, 0, 10, 4, 1, '#B5523B');
  v.push(...catModel({ x: 2, y: 1, z: 1 }, 1, coat, { sleeping: true, parts: true }));
  return v;
}
