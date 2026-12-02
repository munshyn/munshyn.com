import type { CSSProperties } from 'react';
import { renderIsoSvg } from '@/lib/voxel/iso-svg';
import { add, box, type Voxel } from '@/lib/voxel/types';

/** Voxel cloud: three stacked slabs, flat-coloured so the layer opacity does the shading. */
function cloud(seed: number, w: number): string {
  const v: Voxel[] = [];
  box(v, 0, 0, 0, w, 3, 1, '#FCE3D2');
  box(v, 1, 0, 1, Math.max(2, w - 3), 2, 1, '#FCE3D2');
  if (w > 6) box(v, 3, 0, 2, 3, 2, 1, '#FCE3D2');
  return renderIsoSvg(v, { noise: 0, seed, pad: 2, unit: 6 });
}

export type CloudLayer = 'far' | 'mid' | 'near';

/** [left %, top %, width px] inside one strip; the top is a percentage of the layer's band, sized so every cloud fits it. */
const CLOUDS: Record<CloudLayer, { svg: string; at: [number, number, number] }[]> = {
  far: [
    { svg: cloud(1, 5), at: [4, 10, 60] },
    { svg: cloud(2, 7), at: [30, 4, 80] },
    { svg: cloud(3, 4), at: [55, 14, 50] },
    { svg: cloud(4, 6), at: [78, 7, 70] },
  ],
  mid: [
    { svg: cloud(5, 8), at: [12, 6, 100] },
    { svg: cloud(6, 6), at: [45, 14, 70] },
    { svg: cloud(7, 9), at: [74, 10, 100] },
  ],
  near: [
    { svg: cloud(8, 11), at: [20, 4, 115] },
    { svg: cloud(9, 9), at: [64, 8, 100] },
  ],
};

/** One drifting layer: two identical strips side by side, the layer scrolls half its width. Server markup from trusted data. */
export function SkyCloudLayer({ layer, className = '' }: { layer: CloudLayer; className?: string }) {
  const strip = CLOUDS[layer].map(({ svg, at }, i) => (
    <span
      key={i}
      className="cloud"
      style={{ left: `${at[0]}%`, top: `${at[1]}%`, width: `${at[2]}px` }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  ));
  return (
    <div className={`sky-clouds sky-clouds-${layer} ${className}`.trim()} aria-hidden="true">
      <div className="sky-strip">{strip}</div>
      <div className="sky-strip">{strip}</div>
    </div>
  );
}

/** The mobile cloud band: far and mid layers inside the landing scene, above the yard. */
export function SkySceneClouds() {
  return (
    <div className="sky-clouds-scene" aria-hidden="true">
      <SkyCloudLayer layer="far" />
      <SkyCloudLayer layer="mid" />
    </div>
  );
}

// Skyline: near-black houses along x = -y; the layer's opacity lets the sky tint them, and their windows light once.
const SKYLINE = (() => {
  const v: Voxel[] = [];
  let n = 0;
  Array.from({ length: 26 }, (_, k) => [6, 9, 5, 11, 7, 13, 8, 10, 6, 12, 7, 9][k % 12]).forEach((h, k) => {
    const x = k * 4;
    const y = -k * 4;
    // Each house is a stack of 3x3x3 blocks: one polygon trio per block keeps the markup small.
    for (let z = 0; z < h; z += 3) add(v, x, y, z, '#141018', { s: 3 });
    for (let z = 2; z < h - 1; z += 3) {
      add(v, x + 1, y + 3, z, '#FFD34E', { flat: true, front: true, cls: 'win', delay: (n++ * 397) % 6000 });
    }
  });
  return renderIsoSvg(v, { noise: 0.04, unit: 9 }).replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ');
})();

const STARS = Array.from({ length: 13 }, (_, i) => ({
  left: `${(i * 37 + 11) % 97}%`,
  top: `${(i * 23 + 5) % 34}%`,
  '--tw': `${3 + (i % 4)}s`,
  '--td': `-${(i * 0.7).toFixed(1)}s`,
})) as CSSProperties[];

const FLIES = Array.from({ length: 7 }, (_, i) => ({
  left: `${48 + i * 7}%`,
  bottom: `${10 + ((i * 13) % 22)}%`,
  '--fd': `${12 + (i % 4) * 2}s`,
  '--fdl': `-${(i * 1.9).toFixed(1)}s`,
})) as CSSProperties[];

/** The living sky behind the landing copy: glow, stars, three cloud layers, birds, skyline, fireflies. Pure CSS motion. */
export function SkyLife() {
  return (
    <div className="sky-life" aria-hidden="true">
      <div className="sky-glow" aria-hidden="true" />
      {STARS.map((style, i) => (
        <span key={i} className="sky-star" style={style} aria-hidden="true" />
      ))}
      <SkyCloudLayer layer="far" className="sky-clouds-top" />
      <SkyCloudLayer layer="mid" className="sky-clouds-top" />
      <span className="sky-bird" aria-hidden="true" />
      <span className="sky-bird sky-bird-2" aria-hidden="true" />
      <div className="sky-skyline" aria-hidden="true" dangerouslySetInnerHTML={{ __html: SKYLINE }} />
      <SkyCloudLayer layer="near" className="sky-clouds-top" />
      {FLIES.map((style, i) => (
        <span key={i} className="sky-fly" style={style} aria-hidden="true" />
      ))}
    </div>
  );
}
