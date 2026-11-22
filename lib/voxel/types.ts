export type Voxel = {
  x: number;
  y: number;
  z: number;
  c: string;
  /** size, default 1 */
  s?: number;
  glow?: boolean;
  /** glyph face brightest */
  front?: boolean;
  /** no colour noise */
  flat?: boolean;
  /** CSS class(es) emitted on this voxel's polygons; [a-z0-9- ] only */
  cls?: string;
  /** animation delay in ms, emitted as --d */
  delay?: number;
};

export type Origin = { x: number; y: number; z: number };

export function add(arr: Voxel[], x: number, y: number, z: number, c: string, o: Partial<Voxel> = {}): void {
  arr.push({ x, y, z, c, ...o });
}

export function box(
  arr: Voxel[],
  x0: number,
  y0: number,
  z0: number,
  dx: number,
  dy: number,
  dz: number,
  c: string | null,
  fn?: (x: number, y: number, z: number) => string,
): Voxel[] {
  const start = arr.length;
  for (let x = x0; x < x0 + dx; x++)
    for (let y = y0; y < y0 + dy; y++)
      for (let z = z0; z < z0 + dz; z++) add(arr, x, y, z, fn ? fn(x, y, z) : (c as string));
  return arr.slice(start);
}
