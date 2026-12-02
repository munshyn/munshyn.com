import type { CSSProperties } from 'react';
import type { Cat } from '@/content/types';
import { renderIsoSvg, type ViewBox } from '@/lib/voxel/iso-svg';
import { DEFAULT_COAT, catModel } from '@/lib/voxel/models/cat';
import {
  yardScene,
  yardViewBox,
  YARD_FRONT_LANE,
  YARD_MID_LANE,
  YARD_PERCH,
  type Lane,
} from '@/lib/voxel/models/yard';
import type { Voxel } from '@/lib/voxel/types';
import { laneOffset, legKeyframes, projectPct } from './yardMotion';

const LABEL = 'A little cat yard at dusk, with a cat tree, boxes and yarn';
const LEG_CSS = legKeyframes('yard-leg-a', 0) + legKeyframes('yard-leg-b', 1);

function joinNames(names: string[]): string {
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Server-rendered SVG markup from trusted model data only. */
function Svg({ voxels, viewBox, className }: { voxels: Voxel[]; viewBox: ViewBox; className?: string }) {
  return (
    <div
      className={className}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: renderIsoSvg(voxels, { viewBox }) }}
    />
  );
}

function NameTag({ name, at }: { name: string; at: { left: string; top: string } }) {
  return (
    <span className="nametag" style={at}>
      {name}
    </span>
  );
}

function YardLane({ cat, lane, slot, vb }: { cat: Cat; lane: Lane; slot: 'front' | 'mid'; vb: ViewBox }) {
  const coat = cat.coat ?? DEFAULT_COAT;
  const ahead = lane.travel > 0 ? 'east' : 'west';
  const back = ahead === 'east' ? 'west' : 'east';
  const { sx, sy } = laneOffset(lane.travel, vb);
  const style = { '--dur': `${lane.dur}s`, '--delay': `${lane.delay}s`, '--sx': sx, '--sy': sy } as CSSProperties;
  return (
    <div className={`yard-lane yard-lane-${slot}`} style={style} aria-hidden="true">
      <div className="hop">
        <Svg className="frame frame-a" viewBox={vb} voxels={catModel(lane, 1, coat, { facing: ahead, parts: true })} />
        <Svg className="frame frame-b" viewBox={vb} voxels={catModel(lane, 1, coat, { facing: back, parts: true })} />
        <NameTag name={cat.name} at={projectPct(lane.x + 3, lane.y + 1, lane.z + 7, vb)} />
      </div>
    </div>
  );
}

function YardPerch({ cat, vb }: { cat: Cat; vb: ViewBox }) {
  const p = YARD_PERCH;
  const zzz = projectPct(p.x + 8, p.y, p.z + 6, vb);
  return (
    <div className="yard-perch" aria-hidden="true">
      <Svg
        className="breathe"
        viewBox={vb}
        voxels={catModel(p, 1, cat.coat ?? DEFAULT_COAT, { sleeping: true, parts: true })}
      />
      <span className="zzz" style={zzz}>
        z
      </span>
      <NameTag name={cat.name} at={projectPct(p.x + 3, p.y + 1, p.z + 7, vb)} />
    </div>
  );
}

/**
 * The landing cat yard: stacked SVG layers sharing one viewBox, the base SVG sizing the box.
 * cats[0] walks the front lane, cats[1] naps on the perch, cats[2] wanders the mid lane. No client JS.
 */
export function CatYard({ cats }: { cats: Cat[] }) {
  const s = yardScene();
  const vb = yardViewBox();
  const [front, perch, mid] = cats;
  const names = cats.slice(0, 3).map((c) => c.name);
  const label = names.length ? `${LABEL}, where ${joinNames(names)} ${names.length === 1 ? 'plays' : 'play'}` : LABEL;
  return (
    <div className="yard" role="img" aria-label={label}>
      <Svg className="yard-base" viewBox={vb} voxels={s.base} />
      <Svg className="yard-layer back" viewBox={vb} voxels={s.back} />
      {perch && <YardPerch cat={perch} vb={vb} />}
      {mid && <YardLane cat={mid} lane={YARD_MID_LANE} slot="mid" vb={vb} />}
      <Svg className="yard-layer front" viewBox={vb} voxels={s.front} />
      <Svg className="yard-layer yarn" viewBox={vb} voxels={s.yarn} />
      {front && <YardLane cat={front} lane={YARD_FRONT_LANE} slot="front" vb={vb} />}
      <Svg className="yard-layer lamps" viewBox={vb} voxels={s.lamps} />
      {front && <style dangerouslySetInnerHTML={{ __html: LEG_CSS }} />}
    </div>
  );
}
