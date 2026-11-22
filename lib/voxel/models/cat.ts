import { add, type Origin, type Voxel } from '../types';

import type { CatCoat } from '@/content/types';

export const DEFAULT_COAT: CatCoat = {
  base: '#B8BEC2',
  light: '#CDD2D5',
  stripe: '#4B4F57',
  muzzle: '#E4E6E3',
  eyes: '#E8A53A',
  collar: '#15121C',
  bell: '#E7ECEF',
};

/** The silver classic tabby: folded ears, amber eyes, black collar, silver bell. Faces +x. */
export function catModel(origin: Origin, scale: 1 | 0.5 = 1, coat: CatCoat = DEFAULT_COAT): Voxel[] {
  const SIL = coat.base;
  const SIL2 = coat.light;
  const STR = coat.stripe;
  const PALE = coat.muzzle;
  const arr: Voxel[] = [];
  const A = (x: number, y: number, z: number, c: string, o: Partial<Voxel> = {}) =>
    add(arr, origin.x + x * scale, origin.y + y * scale, origin.z + z * scale, c, { s: scale, ...o });

  // legs
  for (const [x, y] of [[0, 0], [0, 2], [4, 0], [4, 2]]) A(x, y, 0, SIL2);
  // body
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 3; y++)
      for (let z = 1; z < 3; z++) {
        const stripe = z === 2 && x % 2 === 1 && y !== 1;
        A(x, y, z, stripe ? STR : z === 1 ? SIL2 : SIL);
      }
  // head (3x3x3), x 5..7
  for (let x = 5; x < 8; x++)
    for (let y = 0; y < 3; y++)
      for (let z = 2; z < 5; z++) {
        let c = SIL;
        if (z === 4 && y === 1 && x < 7) c = STR; // forehead stripe
        if (z === 4 && x === 5) c = STR; // back of head stripe
        if (x === 7 && z === 2) c = PALE; // muzzle
        A(x, y, z, c);
      }
  A(7, 0, 3, coat.eyes, { glow: true }); // amber eyes
  A(7, 2, 3, coat.eyes, { glow: true });
  A(7, 1, 2, '#D9A3A0'); // nose
  // folded ears: low flat blocks
  A(6, 0, 5, STR);
  A(6, 2, 5, STR);
  // collar + bell
  for (let y = 0; y < 3; y++) A(5, y, 2, coat.collar);
  A(8, 1, 1, coat.bell);
  // tail, banded with dark tip
  A(-1, 1, 2, SIL);
  A(-2, 1, 3, STR);
  A(-2, 1, 4, SIL);
  A(-2, 1, 5, STR);
  return arr;
}
