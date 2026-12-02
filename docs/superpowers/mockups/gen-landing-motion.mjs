// v2: cat yard instead of the HUSNY sign, palette switcher, cat without the bell.
// Usage: node gen-landing-mockup-v2.mjs <repoRoot>
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.argv[2];
const { createJiti } = await import(pathToFileURL(ROOT + '/node_modules/jiti/lib/jiti.mjs').href);
const jiti = createJiti(pathToFileURL(join(ROOT, 'x.mjs')).href, { alias: { '@': ROOT } });
const { renderIsoSvg } = await jiti.import(join(ROOT, 'lib/voxel/iso-svg.ts'));
const { box, add } = await jiti.import(join(ROOT, 'lib/voxel/types.ts'));
const { catModel } = await jiti.import(join(ROOT, 'lib/voxel/models/cat.ts'));
const { cats } = await jiti.import(join(ROOT, 'content/cats.ts'));
const { profile } = await jiti.import(join(ROOT, 'content/profile.ts'));

const U = 14;
const PAD = 10;
const P = (x, y, z) => [(x - y) * U, ((x + y) * U) / 2 - z * U];

// ---------- the cat yard (x along the yard, y = depth, 0 is the back) ----------
const W = 44, D = 14;
const base = [];
box(base, 0, 0, 0, W, D, 1, null, (x, y) => ((x * 7 + y * 3) % 5 === 0 ? '#5F8A35' : (x + y) % 2 ? '#6E9A3E' : '#679339'));
box(base, 1, 0, 0, 12, 6, 1, null, (x) => (x % 3 === 0 ? '#93673F' : '#A87B4F')); // wooden deck under the cat tree
for (const [x, y] of [[16, 12], [17, 12], [16, 13], [36, 13], [42, 6], [14, 0], [27, 0], [28, 0], [43, 1]]) add(base, x, y, 1, '#4F7A2C');

// back props (y <= 4)
const back = [];
const CARPET = '#D9C3A0', SISAL = '#C8A46A', SISAL2 = '#B08B52';
box(back, 2, 1, 1, 4, 4, 1, CARPET); // tree base
for (let z = 2; z < 9; z++) add(back, 4, 2, z, z % 2 ? SISAL : SISAL2); // trunk
box(back, 3, 1, 5, 3, 3, 1, CARPET); // mid platform
box(back, 2, 0, 9, 10, 4, 1, CARPET); // top bed
for (let x = 2; x < 12; x++) add(back, x, 0, 10, '#C4AC86'); // back rim of the bed
for (let z = 2; z < 9; z++) add(back, 10, 2, z, z % 2 ? SISAL2 : SISAL); // second trunk
add(back, 11, 3, 4, '#C2553C'); // dangling toy
box(back, 17, 1, 1, 4, 4, 3, '#C9955A'); // box stack
box(back, 18, 1, 4, 3, 3, 2, '#B98447');
for (let x = 17; x < 21; x++) add(back, x, 4, 2, '#A8763C', { flat: true }); // tape line
box(back, 37, 1, 1, 5, 3, 1, '#B5523B'); // cushion
for (const [x, y] of [[37, 1], [41, 1], [37, 3], [41, 3]]) add(back, x, y, 2, '#C96A50');

// front props (y 6..10)
const front = [];
// open cardboard box: walls only
for (let x = 29; x < 34; x++) for (let y = 6; y < 10; y++) {
  const wall = x === 29 || x === 33 || y === 6 || y === 9;
  add(front, x, y, 1, '#C9955A');
  if (wall) { add(front, x, y, 2, '#C9955A'); add(front, x, y, 3, wall && (y === 9) ? '#D7A66A' : '#B98447'); }
}
box(front, 36, 7, 1, 1, 1, 5, SISAL); // scratching post
box(front, 35, 6, 1, 3, 3, 1, CARPET);
add(front, 36, 7, 6, CARPET);
box(front, 40, 8, 1, 2, 2, 1, '#8E8AA0'); // food bowl
add(front, 40, 8, 2, '#D9A86B'); add(front, 41, 9, 2, '#C08F55');
const yarnRed = [];
box(yarnRed, 24, 8, 1, 2, 2, 2, '#C2553C');
yarnRed.forEach((v, i) => { v.cls = 'yarn'; if (i % 3 === 0) v.c = '#D9705A'; });
const yarnTeal = [];
box(yarnTeal, 9, 9, 1, 1, 1, 1, '#3FB8C9');

const lamps = [];
for (const x of [0, 43]) {
  box(lamps, x, 13, 1, 1, 1, 6, '#7A5434');
  add(lamps, x, 13, 7, '#FFD34E', { glow: true, cls: 'vox-lantern' });
}

// ---------- cats ----------
const COATS = [
  undefined,
  { base: '#D9893F', light: '#E9A863', stripe: '#9C5420', muzzle: '#F3E0C8', eyes: '#7BC86C', collar: '#2E5E8C', bell: '#FFD34E' },
  { base: '#2B2633', light: '#3A3445', stripe: '#1B1722', muzzle: '#4A4356', eyes: '#F2D04A', collar: '#B5523B', bell: '#E7ECEF' },
];
const EXAMPLE_NAMES = ['Mochi (example)', 'Pepper (example)'];

const LANES = [
  { x: 4, y: 11, z: 1, travel: 22, dur: 40, delay: -2, layer: 'front' },
  { x: 20, y: 5, z: 1, travel: -10, dur: 47, delay: -20, layer: 'mid' },
];
const PERCH = { x: 3, y: 1, z: 10 }; // napping on the cat tree bed

function catVoxels(o, coat, mirrored, { sleeping = false } = {}) {
  // drop the bell: the stray block in front of the chest, under the mouth
  let v = catModel({ x: 0, y: 0, z: 0 }, 1, coat).filter((q) => !(q.x === 8 && q.z === 1));
  v = v.map((q) => {
    if (q.z === 0) {
      const pairA = (q.x === 0 && q.y === 0) || (q.x === 4 && q.y === 2);
      return { ...q, cls: pairA ? 'leg-a' : 'leg-b' };
    }
    if (sleeping && q.glow) return { ...q, glow: false, c: (coat ?? {}).stripe ?? '#4B4F57' }; // closed eyes
    return q;
  });
  if (mirrored) v = v.map((q) => ({ ...q, x: 6 - q.x }));
  v = v.map((q) => ({ ...q, x: q.x + o.x, y: q.y + o.y, z: q.z + o.z }));
  return v.map((q) => {
    const lx = q.x - o.x;
    const extra = [];
    if (q.cls) extra.push(q.cls);
    if (q.glow) extra.push('blink');
    const isTail = mirrored ? lx > 6 : lx < 0;
    if (isTail) extra.push(q.z - o.z >= 5 ? 'tail tail-tip' : 'tail');
    return { ...q, cls: extra.length ? extra.join(' ') : undefined };
  });
}

// shared viewBox
const all = [...base, ...back, ...front, ...yarnRed, ...lamps, ...catVoxels(PERCH, undefined, false)];
for (const L of LANES) {
  all.push(...catVoxels(L, undefined, false));
  all.push(...catVoxels({ ...L, x: L.x + L.travel }, undefined, false));
}
let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
for (const v of all) {
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
    const [px, py] = P(v.x + a, v.y + b, v.z + c);
    minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py);
  }
}
minY -= 30;
const VB = { x: minX - PAD, y: minY - PAD, w: maxX - minX + PAD * 2, h: maxY - minY + PAD * 2 };
const vbStr = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;
const withVB = (svg) => svg.replace(/viewBox="[^"]*"/, `viewBox="${vbStr}"`).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
const layer = (vox, cls) => `<div class="layer ${cls}" aria-hidden="true">${withVB(renderIsoSvg(vox))}</div>`;

const pct = (vx, vy) => [((vx - VB.x) / VB.w) * 100, ((vy - VB.y) / VB.h) * 100];
const laneStep = (n) => [((n * U) / VB.w) * 100, (((n * U) / 2) / VB.h) * 100];

function catLane(L, i) {
  const coat = COATS[i];
  const name = i === 0 ? (cats[0]?.name ?? 'Lonnie Lorem') : EXAMPLE_NAMES[i - 1];
  const fwd = L.travel > 0;
  const a = withVB(renderIsoSvg(catVoxels(L, coat, !fwd)));
  const b = withVB(renderIsoSvg(catVoxels(L, coat, fwd)));
  const [tx, ty] = pct(...P(L.x + 3, L.y + 1, L.z + 7));
  const [sx, sy] = laneStep(L.travel);
  return `<div class="lane ${L.layer} cat-${i}" style="--dur:${L.dur}s;--delay:${L.delay}s;--sx:${sx.toFixed(3)}%;--sy:${sy.toFixed(3)}%" aria-hidden="true">
    <div class="hop"><div class="frame frame-a">${a}</div><div class="frame frame-b">${b}</div>
    <span class="nametag" style="left:${tx.toFixed(2)}%;top:${ty.toFixed(2)}%">${name}</span></div>
  </div>`;
}
function perchCat(i) {
  const svg = withVB(renderIsoSvg(catVoxels(PERCH, COATS[i], false, { sleeping: true })));
  const [tx, ty] = pct(...P(PERCH.x + 3, PERCH.y + 1, PERCH.z + 7));
  const [zx, zy] = pct(...P(PERCH.x + 8, PERCH.y, PERCH.z + 6));
  return `<div class="perch cat-${i}" aria-hidden="true"><div class="breathe">${svg}</div>
    <span class="zzz" style="left:${zx.toFixed(2)}%;top:${zy.toFixed(2)}%">z</span>
    <span class="nametag" style="left:${tx.toFixed(2)}%;top:${ty.toFixed(2)}%">${EXAMPLE_NAMES[i - 1]}</span></div>`;
}

function legKeyframes(name, phase) {
  let s = `@keyframes ${name}{`;
  for (let p = 0; p <= 100; p++) {
    const walking = p < 35 || (p >= 50 && p < 85);
    s += `${p}%{transform:translateY(${walking && (p + phase) % 2 === 0 ? -3 : 0}px)}`;
  }
  return s + '}';
}

// ---------- clouds ----------
function cloud(seed, w) {
  const v = [];
  box(v, 0, 0, 0, w, 3, 1, '#FCE3D2');
  box(v, 1, 0, 1, Math.max(2, w - 3), 2, 1, '#FCE3D2');
  if (w > 6) box(v, 3, 0, 2, 3, 2, 1, '#FCE3D2');
  return renderIsoSvg(v, { noise: 0, seed, pad: 2, unit: 6 });
}
const CLOUDS = { far: [cloud(1, 5), cloud(2, 7), cloud(3, 4), cloud(4, 6)], mid: [cloud(5, 8), cloud(6, 6), cloud(7, 9)], near: [cloud(8, 11), cloud(9, 9)] };
function cloudStrip(list, which) {
  const pos = { far: [[4, 10, 60], [30, 4, 80], [55, 14, 50], [78, 7, 70]], mid: [[12, 22, 110], [45, 30, 90], [74, 18, 120]], near: [[20, 6, 190], [64, 13, 160]] }[which];
  const half = list.map((c, i) => `<span class="cloud" style="left:${pos[i][0]}%;top:${pos[i][1]}%;width:${pos[i][2]}px">${c}</span>`).join('');
  return `<div class="clouds clouds-${which}" aria-hidden="true"><div class="strip">${half}</div><div class="strip">${half}</div></div>`;
}

// ---------- skyline: near-black houses, the layer's opacity lets the sky tint them ----------
const sky = [];
let w = 0;
Array.from({ length: 26 }, (_, k) => [6, 9, 5, 11, 7, 13, 8, 10, 6, 12, 7, 9][k % 12]).forEach((h, k) => {
  const x = k * 4, y = -k * 4;
  box(sky, x, y, 0, 3, 3, h, '#141018');
  for (let z = 2; z < h - 1; z += 3) add(sky, x + 1, y + 3, z, '#FFD34E', { flat: true, front: true, cls: 'win', delay: (w++ * 397) % 6000 });
});
const skySvg = renderIsoSvg(sky, { noise: 0.04, unit: 9 }).replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ');

const stars = Array.from({ length: 13 }, (_, i) => `<span class="star" style="left:${(i * 37 + 11) % 97}%;top:${(i * 23 + 5) % 34}%;--tw:${3 + (i % 4)}s;--td:-${i * 0.7}s"></span>`).join('');
const flies = Array.from({ length: 7 }, (_, i) => `<span class="fly" style="left:${48 + i * 7}%;bottom:${10 + ((i * 13) % 22)}%;--fd:${12 + (i % 4) * 2}s;--fdl:-${i * 1.9}s"></span>`).join('');

const PALETTES = {
  teal: { label: 'Teal dusk', top: '#163A48', mid: '#2C6A70', bottom: '#F2A98A', glow: '#FFB98A', panel: '#173B47', hi: '#2F6470' },
  moss: { label: 'Moss evening', top: '#1D3127', mid: '#3D5B44', bottom: '#E8B26A', glow: '#FFC47A', panel: '#1F3428', hi: '#3D5B44' },
  ember: { label: 'Ember sunset', top: '#4A1A26', mid: '#8E3538', bottom: '#F4A259', glow: '#FFB067', panel: '#3B1620', hi: '#6E2A30' },
  night: { label: 'Night and amber', top: '#0F1A30', mid: '#24385E', bottom: '#E09F3E', glow: '#F2B451', panel: '#14213D', hi: '#2B4270' },
  purple: { label: 'Current purple', top: '#5B4C9E', mid: '#6E5AA8', bottom: '#F2A98A', glow: '#FFB98A', panel: '#2E2340', hi: '#4A3A63' },
};
const paletteCss = Object.entries(PALETTES)
  .map(([k, p]) => `body[data-pal="${k}"]{--sky-top:${p.top};--sky-mid:${p.mid};--sky-bottom:${p.bottom};--glow:${p.glow};--panel:${p.panel};--panel-hi:${p.hi}}`)
  .join('\n');
const paletteButtons = Object.entries(PALETTES)
  .map(([k, p]) => `<button type="button" data-pal="${k}" aria-pressed="${k === 'teal'}"><i style="background:linear-gradient(${p.top},${p.mid} 70%,${p.bottom})"></i>${p.label}</button>`)
  .join('');

const jersey = readFileSync(join(ROOT, 'assets/fonts/Jersey15-Regular.ttf')).toString('base64');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Landing motion mockup, cat yard</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
@font-face{font-family:'Jersey 15';src:url(data:font/ttf;base64,${jersey}) format('truetype')}
:root{--ink:#1B1424;--cream:#F3E9D2;--lantern:#FFD34E;--lantern-lo:#C98A1E;--stone:#6F6A7E;--px:4px;
--notch:polygon(0 calc(var(--px)*-1),100% calc(var(--px)*-1),calc(100% + var(--px)) 0,calc(100% + var(--px)) 100%,100% calc(100% + var(--px)),0 calc(100% + var(--px)),calc(var(--px)*-1) 100%,calc(var(--px)*-1) 0)}
${paletteCss}
*{box-sizing:border-box}
html,body{margin:0;background:var(--ink);color:var(--cream);font-family:'IBM Plex Mono',monospace;font-size:16px;line-height:1.6}
.mock-bar{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;padding:8px 16px;background:#0e0a14;border-bottom:2px solid #333;font-size:14px}
.mock-bar b{font-family:'Jersey 15';font-size:20px;color:var(--lantern);font-weight:400;margin-right:6px}
.mock-bar .grp{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.mock-bar .grp span{opacity:.75;margin-right:2px}
.mock-bar button{font:inherit;font-size:14px;color:var(--cream);background:#221c2c;border:2px solid #3a3346;padding:2px 10px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
.mock-bar button i{display:inline-block;width:14px;height:14px;border:1px solid #0008}
.mock-bar button[aria-pressed=true]{background:var(--lantern);color:var(--ink);border-color:var(--lantern-lo)}
.btn{font-family:'Jersey 15';font-size:26px;line-height:1;padding:12px 20px 14px;display:inline-flex;align-items:center;gap:10px;color:var(--ink);border:0;text-decoration:none;margin:var(--px);background:var(--lantern);
box-shadow:inset var(--px) var(--px) 0 #fff0a8,inset calc(var(--px)*-1) calc(var(--px)*-1) 0 var(--lantern-lo),0 0 0 var(--px) var(--ink);clip-path:var(--notch)}
.btn-stone{background:var(--stone);color:var(--cream);box-shadow:inset var(--px) var(--px) 0 #908aa1,inset calc(var(--px)*-1) calc(var(--px)*-1) 0 #45405a,0 0 0 var(--px) var(--ink)}

.sky{position:relative;overflow:hidden;min-height:calc(100svh - 44px);display:flex;flex-direction:column;background:linear-gradient(180deg,var(--sky-top) 0%,var(--sky-mid) 72%,var(--sky-bottom) 100%);transition:background .4s}
.glow{position:absolute;inset:auto -10% -20% -10%;height:60%;background:radial-gradient(ellipse at 60% 100%,var(--glow) 0%,transparent 65%);opacity:.18;animation:glow 20s ease-in-out infinite alternate;pointer-events:none}
@keyframes glow{to{opacity:.34}}
.star{position:absolute;width:4px;height:4px;background:#fff9;animation:tw var(--tw) steps(2,end) var(--td) infinite}
@keyframes tw{50%{opacity:.25}}
.clouds{position:absolute;inset:0 auto 0 0;width:200%;display:flex;pointer-events:none;will-change:transform;animation:drift linear infinite}
.clouds .strip{position:relative;width:50%;height:100%}
.cloud{position:absolute;display:block}
.cloud svg{display:block;width:100%;height:auto}
.clouds-far{opacity:.5;animation-duration:140s;animation-delay:-60s}
.clouds-mid{opacity:.7;animation-duration:95s;animation-delay:-30s}
.clouds-near{opacity:.85;animation-duration:60s;animation-delay:-12s}
@keyframes drift{to{transform:translate3d(-50%,0,0)}}
.skyline{position:absolute;left:0;right:0;bottom:0;opacity:.5;pointer-events:none}
.skyline svg{display:block;width:100%;height:clamp(90px,20vh,170px)}
.skyline polygon.win{animation:win 1.2s steps(2,end) calc(1.5s + var(--d)) both}
@keyframes win{from{fill:#141018;stroke:#141018}}
.fly{position:absolute;width:4px;height:4px;background:var(--lantern);box-shadow:0 0 6px var(--lantern);animation:fly var(--fd) ease-in-out var(--fdl) infinite;pointer-events:none;z-index:3}
@keyframes fly{0%,100%{transform:translate(0,0);opacity:.2}25%{transform:translate(18px,-22px);opacity:.9}50%{transform:translate(-10px,-40px);opacity:.4}75%{transform:translate(-24px,-12px);opacity:.85}}
.bird{position:absolute;top:18%;left:-40px;width:4px;height:4px;color:#0006;background:#0006;box-shadow:4px -4px 0,8px 0 0,-4px -4px 0,-8px 0 0;animation:bird 40s linear infinite;pointer-events:none}
.bird.b2{top:24%;animation-delay:-6s;animation-duration:44s}
@keyframes bird{to{transform:translate(calc(100vw + 80px),-30px)}}

.topnav{position:absolute;top:18px;left:56px;right:24px;z-index:5;background:var(--ink);color:var(--lantern);padding:6px 10px;font-family:'Jersey 15';font-size:22px;display:flex;justify-content:space-between}
.topnav span:last-child{color:var(--cream);font-size:18px}
.landing{position:relative;z-index:2;flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);align-items:end}
.copy{padding:96px 0 64px 56px;align-self:center}
.hello{font-family:'Jersey 15';font-size:30px;line-height:1;text-shadow:2px 2px 0 var(--ink);animation:rise .5s ease-out both}
h1{font-family:'Jersey 15';font-weight:400;font-size:clamp(56px,8vw,104px);line-height:.85;margin:6px 0 10px;text-shadow:6px 6px 0 var(--ink);animation:rise .5s ease-out .1s both}
.role{font-family:'Jersey 15';font-size:26px;line-height:1;color:var(--lantern);text-shadow:2px 2px 0 var(--ink);margin:0 0 14px;animation:rise .5s ease-out .2s both}
.pitch{max-width:34ch;font-size:17px;font-weight:500;text-shadow:2px 2px 0 var(--ink);margin:0;animation:rise .5s ease-out .3s both}
.ctas{margin-top:26px;display:flex;flex-wrap:wrap;gap:8px;animation:rise .5s ease-out .4s both}
@keyframes rise{from{transform:translateY(8px);opacity:0}}
.scene-col{padding:0 16px 24px 0}
.scene{position:relative;width:100%}
.scene > svg{display:block;width:100%;height:auto}
.scene .layer,.lane,.perch{position:absolute;inset:0;pointer-events:none}
.scene svg{display:block;width:100%;height:100%}
.layer.back{z-index:1}.perch{z-index:2}.lane.mid{z-index:3}.layer.front{z-index:4}.layer.yarn{z-index:4}.lane.front{z-index:5}.layer.lamps{z-index:6}
.vox-lantern{animation:pulse 3.2s ease-in-out infinite}
@keyframes pulse{50%{opacity:.75}}
.layer.yarn polygon{animation:roll 9s ease-in-out infinite}
@keyframes roll{0%,100%{transform:translate(0,0)}40%{transform:translate(-20px,-10px)}55%{transform:translate(-20px,-10px)}}

.lane{animation:walk var(--dur) linear var(--delay) infinite}
.lane .hop{position:absolute;inset:0;animation:hop var(--dur) linear var(--delay) infinite}
.lane .frame{position:absolute;inset:0}
.lane .frame-a{animation:face-a var(--dur) steps(1,end) var(--delay) infinite}
.lane .frame-b{animation:face-b var(--dur) steps(1,end) var(--delay) infinite}
@keyframes walk{0%{transform:translate(0,0)}35%,50%{transform:translate(var(--sx),var(--sy))}85%,100%{transform:translate(0,0)}}
@keyframes hop{0%,15%,19%,64%,68%,100%{transform:translateY(0)}17%,66%{transform:translateY(-3.5%)}}
@keyframes face-a{0%{opacity:1}50%{opacity:0}100%{opacity:1}}
@keyframes face-b{0%{opacity:0}50%{opacity:1}100%{opacity:0}}
.lane polygon.leg-a{animation:legA var(--dur) steps(1,end) var(--delay) infinite}
.lane polygon.leg-b{animation:legB var(--dur) steps(1,end) var(--delay) infinite}
${legKeyframes('legA', 0)}
${legKeyframes('legB', 1)}
.scene polygon.tail{animation:tail 6s ease-in-out infinite}
.scene polygon.tail-tip{animation:tailtip 6s ease-in-out infinite}
@keyframes tail{0%,70%,100%{transform:translateX(0)}80%{transform:translateX(-2px)}90%{transform:translateX(2px)}}
@keyframes tailtip{0%,70%,100%{transform:translate(0,0)}80%{transform:translate(-4px,-1px)}90%{transform:translate(4px,0)}}
.scene polygon.blink{transform-box:fill-box;transform-origin:center;animation:blink 4.6s steps(1,end) infinite}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(.15)}}
.perch .breathe{position:absolute;inset:0;transform-origin:15% 30%;animation:breathe 3.6s ease-in-out infinite}
@keyframes breathe{50%{transform:scaleY(1.012)}}
.zzz{position:absolute;font-family:'Jersey 15';font-size:18px;color:var(--cream);animation:zzz 3.6s ease-out infinite}
@keyframes zzz{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(10px,-24px);opacity:0}}
.nametag{position:absolute;transform:translate(-50%,-100%);font-family:'Jersey 15';font-size:16px;line-height:1;white-space:nowrap;color:var(--cream);background:var(--panel);padding:3px 6px 4px;box-shadow:0 0 0 2px var(--panel-hi),0 0 0 4px var(--ink)}
.lane:not(.cat-0) .nametag,.perch .nametag{animation:tag var(--dur,40s) steps(1,end) var(--delay,0s) infinite}
@keyframes tag{0%{opacity:0}35%{opacity:1}50%{opacity:0}85%{opacity:1}}
.perch .nametag{animation:none;opacity:0;transition:opacity .3s}
.perch:hover .nametag{opacity:1}
body:not(.many) .cat-1, body:not(.many) .cat-2{display:none}

body.still *, body.still *::before, body.still *::after{animation:none !important;transition:none !important}
@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation:none !important;transition:none !important}}
body.still .frame-b{opacity:0}
body.still .zzz{opacity:0}

@media (max-width:860px){
  .landing{grid-template-columns:1fr}
  .copy{padding:72px 16px 8px}
  .topnav{left:16px;right:16px}
  .topnav span:last-child{display:none}
  .scene-col{padding:0 16px 16px}
  .clouds-near{display:none}
  .cat-1,.cat-2{display:none !important}
}
</style>
</head>
<body data-pal="teal">
<div class="mock-bar" role="toolbar" aria-label="Mockup controls">
  <b>Landing mockup v2</b>
  <div class="grp"><span>Sky:</span>${paletteButtons}</div>
  <div class="grp"><button id="many" type="button" aria-pressed="false">Show 3 cats</button><button id="still" type="button" aria-pressed="false">Motion off</button></div>
</div>
<div class="sky">
  <div class="glow"></div>
  ${stars}
  ${cloudStrip(CLOUDS.far, 'far')}
  ${cloudStrip(CLOUDS.mid, 'mid')}
  <span class="bird"></span><span class="bird b2"></span>
  <div class="skyline" aria-hidden="true">${skySvg}</div>
  ${cloudStrip(CLOUDS.near, 'near')}
  <nav class="topnav"><span>munshyn.com</span><span>Résumé · Play · Contact</span></nav>
  <main class="landing">
    <div class="copy">
      <div class="hello">Hi, I'm</div>
      <h1>${profile.name}</h1>
      <p class="role">${profile.role}</p>
      <p class="pitch">${profile.pitch}</p>
      <div class="ctas">
        <a class="btn" href="#">Play as my cat</a>
        <a class="btn btn-stone" href="#">Read the résumé</a>
        <a class="btn btn-stone" href="#">Email</a>
      </div>
    </div>
    <div class="scene-col">
      <div class="scene" role="img" aria-label="A little cat yard at dusk with a cat tree, boxes and yarn, where my cats play">
        ${withVB(renderIsoSvg(base))}
        ${layer(back, 'back')}
        ${perchCat(2)}
        ${catLane(LANES[1], 1)}
        ${layer(front, 'front')}
        ${layer([...yarnRed, ...yarnTeal], 'yarn')}
        ${catLane(LANES[0], 0)}
        ${layer(lamps, 'lamps')}
      </div>
    </div>
  </main>
  ${flies}
</div>
<script>
document.querySelectorAll('[data-pal]').forEach((b) => b.tagName === 'BUTTON' && (b.onclick = () => {
  document.body.dataset.pal = b.dataset.pal;
  document.querySelectorAll('button[data-pal]').forEach((x) => x.setAttribute('aria-pressed', x === b));
}));
const t = (id, cls) => (document.getElementById(id).onclick = (e) => e.currentTarget.setAttribute('aria-pressed', document.body.classList.toggle(cls)));
t('many', 'many'); t('still', 'still');
</script>
</body>
</html>`;

const out = join(ROOT, 'docs/superpowers/mockups/landing-motion.html');
writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(1) + ' KB');
