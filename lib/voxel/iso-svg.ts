import type { Voxel } from './types';

export type IsoOptions = {
  unit?: number;
  pad?: number;
  noise?: number;
  seed?: number;
  /** omitted: the SVG is aria-hidden */
  label?: string;
  /** use this viewBox verbatim (shared across layers) instead of the computed one */
  viewBox?: ViewBox;
};

export type ViewBox = { x: number; y: number; w: number; h: number };

function hex2rgb(h: string): number[] {
  const s = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}

function shade(h: string, f: number): string {
  return `rgb(${hex2rgb(h)
    .map((v) => Math.max(0, Math.min(255, Math.round(v * f))))
    .join(',')})`;
}

function rnd(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** FNV-1a, base36: stable id derived from the input. */
function hash(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

const escapeAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Optional CSS hooks for animation. Throws on a class outside [a-z0-9- ]. */
function motionAttrs(v: Voxel): string {
  let s = '';
  if (v.cls !== undefined) {
    if (!/^[a-z0-9][a-z0-9 -]*$/.test(v.cls)) throw new Error(`Invalid voxel class: ${v.cls}`);
    s += ` class="${v.cls}"`;
  }
  if (v.delay !== undefined) {
    if (!Number.isFinite(v.delay) || v.delay < 0) throw new Error(`Invalid voxel delay: ${v.delay}`);
    s += ` style="--d:${Math.round(v.delay)}ms"`;
  }
  return s;
}

const CORNERS = [
  [0, 0, 0],
  [1, 0, 0],
  [0, 1, 0],
  [1, 1, 0],
  [0, 0, 1],
  [1, 0, 1],
  [0, 1, 1],
  [1, 1, 1],
] as const;

/** The viewBox renderIsoSvg computes for these voxels. */
export function isoBounds(voxels: Voxel[], unit = 14, pad = 10): ViewBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const v of voxels) {
    const d = v.s ?? 1;
    for (const [a, b, c] of CORNERS) {
      const x = v.x + a * d;
      const y = v.y + b * d;
      const px = (x - y) * unit;
      const py = ((x + y) * unit) / 2 - (v.z + c * d) * unit;
      minX = Math.min(minX, px);
      maxX = Math.max(maxX, px);
      minY = Math.min(minY, py);
      maxY = Math.max(maxY, py);
    }
  }
  if (voxels.length === 0) minX = minY = maxX = maxY = 0;
  return { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
}

export function renderIsoSvg(voxels: Voxel[], opts: IsoOptions = {}): string {
  const { unit = 14, pad = 10, noise = 0.08, seed = 7, label } = opts;
  const r = rnd(seed);
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const set = new Set(voxels.map((v) => key(v.x, v.y, v.z)));
  const P = (x: number, y: number, z: number): [number, number] => [(x - y) * unit, ((x + y) * unit) / 2 - z * unit];

  const vb = opts.viewBox ?? isoBounds(voxels, unit, pad);

  const id = `glow-${hash(JSON.stringify([voxels, unit, pad, noise, seed]))}`;
  const sorted = [...voxels].sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);
  let out = '';
  let hasGlow = false;
  const poly = (pts: [number, number][], fill: string, glow?: boolean, extra = '') => {
    if (glow) hasGlow = true;
    out += `<polygon points="${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}" fill="${fill}" stroke="${fill}" stroke-width=".6"${extra}${glow ? ` filter="url(#${id})"` : ''}/>`;
  };

  for (const v of sorted) {
    const n = v.flat ? 1 : 1 + (r() - 0.5) * noise * 2;
    const { x, y, z } = v;
    const d = v.s ?? 1;
    const extra = motionAttrs(v);
    const f = v.front ? [0.62, 1.18, 0.42] : [1.12, 0.86, 0.66];
    if (!set.has(key(x, y, z + d)))
      poly([P(x, y, z + d), P(x + d, y, z + d), P(x + d, y + d, z + d), P(x, y + d, z + d)], shade(v.c, f[0] * n), v.glow, extra);
    if (!set.has(key(x, y + d, z)))
      poly([P(x, y + d, z), P(x + d, y + d, z), P(x + d, y + d, z + d), P(x, y + d, z + d)], shade(v.c, f[1] * n), v.glow, extra);
    if (!set.has(key(x + d, y, z)))
      poly([P(x + d, y, z), P(x + d, y + d, z), P(x + d, y + d, z + d), P(x + d, y, z + d)], shade(v.c, f[2] * n), v.glow, extra);
  }

  const a11y = label ? `role="img" aria-label="${escapeAttr(label)}"` : 'aria-hidden="true"';
  const defs = hasGlow
    ? `<defs><filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.x} ${vb.y} ${vb.w} ${vb.h}"${opts.viewBox ? ' preserveAspectRatio="xMidYMax meet"' : ''} ${a11y} shape-rendering="crispEdges">${defs}${out}</svg>`;
}
