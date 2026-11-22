import type { CatCoat } from '@/content/types';
import { add, box, type Voxel } from '../types';
import { catModel } from './cat';
import { wordModel } from './letters';

/** Stone slab, HUSNY letters, the cat at the end, two lantern posts. */
export function heroScene(): Voxel[] {
  const a: Voxel[] = [];
  box(a, 0, 0, 0, 42, 7, 1, null, (x, y) => ((x * 7 + y * 3) % 5 === 0 ? '#6E6A79' : '#7E7A8C'));
  box(a, 0, 0, 1, 42, 1, 1, '#6E9A3E');
  a.push(
    ...wordModel('HUSNY', { x: 1, y: 2, z: 1 }, ['#C2553C', '#D9B074', '#C2553C', '#D9B074', '#C2553C'], (letter, row) => ({
      cls: 'vox-drop',
      delay: letter * 180 + row * 60,
    })),
  );
  const CAT_X = 32;
  a.push(
    ...catModel({ x: CAT_X, y: 3, z: 1 }).map((v) => ({
      ...v,
      cls: ['vox-cat', v.glow ? 'vox-blink' : '', v.x < CAT_X ? 'vox-tail' : ''].filter(Boolean).join(' '),
    })),
  );
  box(a, 0, 6, 1, 1, 1, 3, '#7A5434');
  add(a, 0, 6, 4, '#FFD34E', { glow: true, cls: 'vox-lantern' });
  box(a, 41, 6, 1, 1, 1, 3, '#7A5434');
  add(a, 41, 6, 4, '#FFD34E', { glow: true, cls: 'vox-lantern' });
  return a;
}

/** Checker slab with the cat on it. */
export function catPortrait(coat?: CatCoat): Voxel[] {
  const a: Voxel[] = [];
  box(a, 0, 0, 0, 10, 5, 1, null, (x, y) => ((x + y) % 2 ? '#7E7A8C' : '#6E6A79'));
  a.push(...catModel({ x: 2, y: 1, z: 1 }, 1, coat));
  return a;
}

export function buildThumb(slug: string): Voxel[] {
  const a: Voxel[] = [];
  switch (slug) {
    case 'home-server':
      box(a, 0, 0, 0, 4, 3, 1, '#5D5868');
      box(a, 1, 1, 1, 2, 1, 4, '#2A2038');
      for (let z = 1; z < 5; z++) add(a, 1, 2, z, z % 2 ? '#6E9A3E' : '#3FB8C9', { glow: true });
      break;
    case 'vue-workshop':
      box(a, 0, 0, 0, 5, 3, 1, '#A87B4F');
      box(a, 0, 0, 1, 5, 1, 3, '#2F4A3A');
      add(a, 1, 1, 1, '#E7E2D6');
      add(a, 3, 1, 1, '#E7E2D6');
      break;
    case 'this-site':
      box(a, 0, 0, 0, 5, 4, 1, '#6E9A3E');
      box(a, 0, 0, 1, 2, 2, 3, '#B5523B');
      box(a, 3, 0, 1, 2, 2, 2, '#8E8AA0');
      add(a, 3, 3, 1, '#B8BEC2');
      add(a, 4, 3, 1, '#B8BEC2');
      break;
    default:
      // generic crate
      box(a, 0, 0, 0, 4, 3, 1, '#5D5868');
      box(a, 1, 0, 1, 2, 2, 2, '#A87B4F');
      add(a, 1, 0, 3, '#C9A36A');
      add(a, 2, 1, 3, '#C9A36A');
  }
  return a;
}
