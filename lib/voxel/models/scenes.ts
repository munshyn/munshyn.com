import type { CatCoat } from '@/content/types';
import { add, box, type Voxel } from '../types';
import { catModel } from './cat';

/** Checker slab with the cat on it. */
export function catPortrait(coat?: CatCoat): Voxel[] {
  const a: Voxel[] = [];
  box(a, 0, 0, 0, 10, 5, 1, null, (x, y) => ((x + y) % 2 ? '#78898D' : '#66777C'));
  a.push(...catModel({ x: 2, y: 1, z: 1 }, 1, coat));
  return a;
}

export function buildThumb(slug: string): Voxel[] {
  const a: Voxel[] = [];
  switch (slug) {
    case 'home-server':
      box(a, 0, 0, 0, 4, 3, 1, '#53656B');
      box(a, 1, 1, 1, 2, 1, 4, '#10252D');
      for (let z = 1; z < 5; z++) add(a, 1, 2, z, z % 2 ? '#6E9A3E' : '#3FB8C9', { glow: true });
      break;
    case 'this-site':
      box(a, 0, 0, 0, 5, 4, 1, '#6E9A3E');
      box(a, 0, 0, 1, 2, 2, 3, '#B5523B');
      box(a, 3, 0, 1, 2, 2, 2, '#8CA0A4');
      add(a, 3, 3, 1, '#B8BEC2');
      add(a, 4, 3, 1, '#B8BEC2');
      break;
    default:
      // generic crate
      box(a, 0, 0, 0, 4, 3, 1, '#53656B');
      box(a, 1, 0, 1, 2, 2, 2, '#A87B4F');
      add(a, 1, 0, 3, '#C9A36A');
      add(a, 2, 1, 3, '#C9A36A');
  }
  return a;
}
