import { add, box, type Voxel } from '@/lib/voxel/types';
import { buildThumb } from '@/lib/voxel/models/scenes';
import { wordModel } from '@/lib/voxel/models/letters';
import { LARGE_SLOT, PLOT, SMALL_SLOT, STALL_ROWS, STALL_STAIR_X, type Placed } from '../logic/slots';
import { ROOFTOP_BODY } from '../logic/layout';

/**
 * Voxel conventions here match lib/voxel: x = layout x, y = layout z (south is +y, the side the
 * camera sees), z = height. Every voxel stays inside the footprint the test grid calls solid, so
 * nothing overhangs a walkable cell.
 */

const WALLS = ['#B5523B', '#A87B4F', '#5E7F86', '#66777C'];
const ROOF = '#4C6A73';
const DOOR = '#10252D';
const LANTERN = '#FFD34E';
const WOOD = '#7A5434';

/** Last write wins, so shops can overwrite wall voxels with doors, bands and windows. */
export function uniq(arr: Voxel[]): Voxel[] {
  const m = new Map<string, Voxel>();
  for (const v of arr) m.set(`${v.x},${v.y},${v.z}`, v);
  return [...m.values()];
}

const sum = (s: string) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0);
const cell = (n: number, size: number) => Math.floor(n - size / 2 + 1e-9);

/** Group id for pieces that can occlude the cat and fade out, otherwise null. */
export function signGroup(p: Placed): string | null {
  if (p.kind === 'intro') return 'building:rooftop';
  if (p.kind === 'contact') return 'building:tower';
  if (p.kind === 'skill' && p.size === 'large') return `building:shop-${p.skill.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (p.kind === 'skill') {
    // small stalls fade by row segment (split at the stair gap) so draw calls stay low
    const x = p.pos[0];
    const z = p.pos[2];
    // the east pocket sits north of the first stall row
    if (z - SMALL_SLOT.z / 2 < STALL_ROWS[0]) return 'building:stalls-pocket';
    return `building:stalls-${Math.round(z)}-${x < STALL_STAIR_X ? 'w' : 'e'}`;
  }
  return null;
}

/** A lamp post: dark post and a glowing lantern on top, tagged so the scene can light it. */
export function lamp(x: number, y: number, z: number): Voxel[] {
  const a: Voxel[] = [];
  box(a, x, y, z, 1, 1, 3, '#1F4552');
  add(a, x, y, z + 3, LANTERN, { glow: true, cls: 'lantern' });
  return a.map((v) => ({ ...v, flat: true }));
}

function shop(p: Extract<Placed, { kind: 'skill' }>): Voxel[] {
  const large = p.size === 'large';
  const S = large ? LARGE_SLOT : SMALL_SLOT;
  const x0 = cell(p.pos[0], S.x);
  const y0 = cell(p.pos[2], S.z);
  const seed = sum(p.skill.name);
  const wall = WALLS[seed % WALLS.length];
  const H = large ? 5 + (seed % 2) * 2 : 3;
  const front = y0 + S.z - 1;
  const a: Voxel[] = [];
  box(a, x0, y0, 0, S.x, S.z, H, null, (x, y, z) => (z === H - 1 ? ROOF : (x + y + z) % 5 === 0 ? '#C0623F' : wall));
  const band = large ? 3 : 1;
  for (let x = x0; x < x0 + S.x; x++) add(a, x, front, band, p.skill.color, { glow: true });
  if (large) {
    box(a, x0 + 1, front, 0, 2, 1, 2, DOOR); // door
    add(a, x0 + 4, front, 1, LANTERN, { glow: true }); // window light
    add(a, x0 + 5, front, 1, LANTERN, { glow: true });
  } else {
    add(a, x0 + 1, front, 0, DOOR);
  }
  return uniq(a).map((v) => ({ ...v, flat: true }));
}

function build(p: Extract<Placed, { kind: 'project' }>): Voxel[] {
  const x0 = cell(p.pos[0], PLOT.x);
  const y0 = cell(p.pos[2], PLOT.z);
  const a: Voxel[] = [];
  box(a, x0, y0, 0, PLOT.x, PLOT.z, 1, null, (x, y) => ((x + y) % 2 ? '#78898D' : '#66777C'));
  // buildThumb is 4-5 blocks wide, so doubling it would spill out of the 6x6 plot: keep it 1:1 on a plinth
  const thumb = buildThumb(p.project.slug);
  const w = Math.max(...thumb.map((v) => v.x)) + 1;
  const d = Math.max(...thumb.map((v) => v.y)) + 1;
  const ox = x0 + Math.floor((PLOT.x - w) / 2);
  const oy = y0 + Math.floor((PLOT.z - d) / 2);
  for (const v of thumb) a.push({ ...v, x: v.x + ox, y: v.y + oy, z: v.z + 1 });
  a.push(...lamp(x0, y0 + PLOT.z - 1, 1), ...lamp(x0 + PLOT.x - 1, y0 + PLOT.z - 1, 1));
  return uniq(a).map((v) => ({ ...v, flat: true }));
}

function intro(p: Extract<Placed, { kind: 'intro' }>): Voxel[] {
  const x = Math.floor(p.pos[0]);
  const y = Math.floor(p.pos[2]);
  const z = p.pos[1];
  const a: Voxel[] = [];
  box(a, x, y, z, 1, 1, 2, WOOD);
  add(a, x, y, z + 2, LANTERN, { glow: true, cls: 'lantern' });
  // HUSNY is 29 blocks wide: in 0.4-size blocks it fits the rooftop's 12-wide back rim and faces the camera
  const letters = wordModel('HUSNY', { x: 0, y: 0, z: 0 }, ['#C2553C', '#D9B074']);
  for (const v of letters)
    a.push({ ...v, x: ROOFTOP_BODY.x0 + 0.2 + v.x * 0.4, y: ROOFTOP_BODY.z0 + 0.3, z: 3 + v.z * 0.4, s: 0.4 });
  // lanterns on the rim, away from the stair
  a.push(...lamp(ROOFTOP_BODY.x0 + 1, ROOFTOP_BODY.z0 + 1, 3), ...lamp(ROOFTOP_BODY.x1 - 2, ROOFTOP_BODY.z0 + 1, 3));
  return a.map((v) => ({ ...v, flat: true }));
}

function contact(p: Extract<Placed, { kind: 'contact' }>): Voxel[] {
  const x = Math.floor(p.pos[0]);
  const y = Math.floor(p.pos[2]);
  const z = p.pos[1];
  const a: Voxel[] = [];
  add(a, x, y, z, '#53656B'); // mailbox post
  add(a, x, y, z + 1, '#C2553C'); // mailbox
  add(a, x, y, z + 2, LANTERN, { glow: true, cls: 'lantern' }); // flag light
  box(a, x, y, z + 3, 1, 1, 6, '#8CA0A4'); // antenna
  add(a, x, y, z + 9, '#E8475F', { glow: true });
  return a.map((v) => ({ ...v, flat: true }));
}

function signpost(p: Extract<Placed, { kind: 'signpost' }>): Voxel[] {
  const x = Math.floor(p.pos[0]);
  const y = Math.floor(p.pos[2]);
  const a: Voxel[] = [];
  box(a, x, y, 0, 1, 1, 3, WOOD);
  add(a, x, y, 3, '#A87B4F');
  add(a, x, y, 4, LANTERN, { glow: true, cls: 'lantern' });
  return a.map((v) => ({ ...v, flat: true }));
}

export function signVoxels(p: Placed): Voxel[] {
  switch (p.kind) {
    case 'skill':
      return shop(p);
    case 'project':
      return build(p);
    case 'intro':
      return intro(p);
    case 'contact':
      return contact(p);
    case 'signpost':
      return signpost(p);
  }
}
