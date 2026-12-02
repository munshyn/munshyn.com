import type { CSSProperties } from 'react';
import { renderIsoSvg } from '@/lib/voxel/iso-svg';
import { add, box, type Voxel } from '@/lib/voxel/types';

/** Voxel cloud of a given width: three stacked slabs, flat-coloured so the layer opacity does the shading. */
function cloud(w: number): { viewBox: string; inner: string } {
  const v: Voxel[] = [];
  box(v, 0, 0, 0, w, 3, 1, '#FCE3D2');
  box(v, 1, 0, 1, Math.max(2, w - 3), 2, 1, '#FCE3D2');
  if (w > 6) box(v, 3, 0, 2, 3, 2, 1, '#FCE3D2');
  const svg = renderIsoSvg(v, { noise: 0, pad: 2, unit: 6 });
  return { viewBox: /viewBox="([^"]*)"/.exec(svg)![1], inner: svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')) };
}

export type CloudLayer = 'far' | 'mid' | 'near';

/** [left %, top %, shape width, width px] inside one strip; the top is a percentage of the layer's band, sized so every cloud fits it. */
const PLACED: Record<CloudLayer, [number, number, number, number][]> = {
  far: [[4, 10, 5, 60], [30, 4, 7, 80], [55, 14, 4, 50], [78, 7, 6, 70]],
  mid: [[12, 6, 8, 100], [45, 14, 6, 70], [74, 10, 9, 100]],
  near: [[20, 4, 11, 115], [64, 8, 9, 100]],
};
const SHAPES = new Map<number, { viewBox: string; inner: string }>();
for (const list of Object.values(PLACED)) for (const [, , w] of list) if (!SHAPES.has(w)) SHAPES.set(w, cloud(w));

/** Each distinct cloud shape once, as a symbol; every drifting cloud is a <use> of one. Render once per page (SkyLife does). */
function SkyCloudDefs() {
  const html = [...SHAPES].map(([w, c]) => `<symbol id="sky-cloud-${w}" viewBox="${c.viewBox}">${c.inner}</symbol>`).join('');
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      shapeRendering="crispEdges"
      dangerouslySetInnerHTML={{ __html: `<defs>${html}</defs>` }}
    />
  );
}

/** One drifting layer: two identical strips side by side, the layer scrolls half its width. Server markup from trusted data. */
export function SkyCloudLayer({ layer, className = '' }: { layer: CloudLayer; className?: string }) {
  const strip = PLACED[layer].map(([left, top, w, px], i) => {
    // A <use> of a <symbol> starts at (0,0) with 100% size, so give it the symbol's own box,
    // otherwise a viewBox with negative origin shifts and clips the cloud.
    const [vx, vy, vw, vh] = SHAPES.get(w)!.viewBox.split(' ');
    return (
      <span key={i} className="cloud" style={{ left: `${left}%`, top: `${top}%`, width: `${px}px` }}>
        <svg viewBox={SHAPES.get(w)!.viewBox} aria-hidden="true">
          <use href={`#sky-cloud-${w}`} x={vx} y={vy} width={vw} height={vh} />
        </svg>
      </span>
    );
  });
  return (
    <div className={`sky-clouds sky-clouds-${layer} ${className}`.trim()} aria-hidden="true">
      <div className="sky-strip">{strip}</div>
      <div className="sky-strip">{strip}</div>
    </div>
  );
}

/** The mobile cloud band: far and mid layers inside the landing scene, above the yard. Needs the symbols SkyLife renders. */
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
      <SkyCloudDefs />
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
