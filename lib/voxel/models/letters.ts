import { add, type Origin, type Voxel } from '../types';

const FONT: Record<string, string[]> = {
  H: ['1001', '1001', '1111', '1001', '1001'],
  U: ['1001', '1001', '1001', '1001', '0110'],
  S: ['0111', '1000', '0110', '0001', '1110'],
  N: ['1001', '1101', '1011', '1001', '1001'],
  Y: ['10001', '01010', '00100', '00100', '00100'],
};

/** Pixel block letters along +x, glyph face towards +y. Throws on a glyph with no bitmap. */
export function wordModel(
  text: 'HUSNY' | (string & {}),
  origin: Origin,
  colors: string[],
  /** optional animation tagging per voxel, given the letter index and the row counted bottom-up (0 = bottom) */
  motion?: (letter: number, rowFromBottom: number) => Pick<Voxel, 'cls' | 'delay'>,
): Voxel[] {
  const arr: Voxel[] = [];
  let x = origin.x;
  [...text].forEach((ch, i) => {
    const g = FONT[ch];
    if (!g) throw new Error(`Unsupported glyph: ${ch}`);
    g.forEach((row, ri) =>
      [...row].forEach((b, ci) => {
        if (b === '1') add(arr, x + ci, origin.y, origin.z + (4 - ri), colors[i % colors.length], { front: true, flat: true, ...motion?.(i, 4 - ri) });
      }),
    );
    x += g[0].length + 2;
  });
  return arr;
}
