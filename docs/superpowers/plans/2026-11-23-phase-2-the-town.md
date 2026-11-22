# Block Town — Phase 2 (The Town, Core) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `/play`, a 3D block town where the visitor walks Lonnie Lorem through five districts: Rooftop, Market Street, Plaza, Builds Yard and Signal Tower. Every sign opens an HTML panel built from `content/`. Desktop uses the keyboard; mobile is playable with **one thumb**.

**Architecture:**
- **Route and loading:** `/play` is a server page that renders a client-only `<Game/>` through `next/dynamic` with `ssr: false`, from a small client wrapper.
- **What's pure and what's React:** all game rules are pure TypeScript in `world/logic/` and unit-tested without WebGL. These are the town layout, district bounds, slot filling, input gestures, movement maths, auto-hop, the animation state machine and occluder picking. React Three Fiber components in `world/scene/` only render that state.
- **Static town geometry:** built from the same `Voxel` data as the 2D pages, merged into one `InstancedMesh` per colour, with merged box colliders.
- **HUD:** plain React DOM over the canvas, driven by a zustand store.

**Tech Stack:** Next.js 16.2.7, React 19.2.4, three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7, @react-three/rapier 2.2, @react-three/postprocessing 3.2 (High quality only), zustand 5, Vitest + RTL, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-22-cat-city-portfolio-design.md`.
- **Read first:** §5.2, §6 (all, especially §6.3: mobile is one-thumb only, updated 2026-11-23), §7, §9, §11 Phase 2.
- **Visual reference:** `docs/superpowers/mockups/block-town.html`, screens 2–4. The mockup's mobile Jump, Meow and Read buttons are **superseded** by the one-thumb controls.

## Global Constraints

- **AGENTS.md:** read the matching guide in `node_modules/next/dist/docs/01-app/` before using a Next API. In particular, `ssr: false` is only allowed inside a Client Component (`02-guides/lazy-loading.md`).
- **Versions (exact or caret on these):** three@^0.187.0, @types/three@^0.187.0, @react-three/fiber@^9.8.2, @react-three/drei@^10.7.9, @react-three/rapier@^2.2.0, @react-three/postprocessing@^3.2.2, postprocessing@^6.36, zustand@^5.1.0. No other runtime dependencies.
- **Keep the 2D pages free of 3D code:** `/` and `/resume` must not import anything under `world/` or any three/R3F package. Their no-client-JS rules from Phase 1 still hold.
- **Mobile is one thumb:**
  - No interaction may require two simultaneous touches.
  - No on-screen Jump, Meow or Read buttons.
  - A tap is a touch that moves < 10px and lasts < 250ms; anything else is a drag.
  - Taps on HUD elements never move the cat.
- **Camera:** fixed yaw, angled top-down follow (35–45° pitch), eased, no rotation in v1. Blocks between the camera and the cat fade out.
- **Movement:** relative to the screen (W / stick-up = up-screen). Auto-hop onto 1-block steps on all devices; Space is optional.
- **Scale:** world block = 1 unit. The cat uses `catModel(origin, 0.5, coat)` (half-size voxels), with Lonnie's coat from `content.cats[0]`.
- **Visual:** the palette, fonts and bevel UI are exactly as on the 2D pages (reuse the `.bevel`, `.btn`, `.keycap`, `.item-slot` classes). Dusk sky, no rain. Lanterns and sign bands glow, with bloom on High only.
- **Budgets:**
  - First playable JS + wasm ≤ 3 MB compressed.
  - 60 fps desktop, ≥ 30 fps on a mid-range phone.
  - Draw calls ≤ 150 on the starting view.
- **Accessibility:**
  - HUD and panels are real DOM: focusable, Esc closes, focus returns to the canvas wrapper.
  - `prefers-reduced-motion` disables camera easing, idle animations and the panel slide (instant states instead).
  - If WebGL is unavailable, `/play` shows a message and a link to `/resume`, and never a blank page.
- **Content:** every panel reads from `content/`. Never render phone numbers, addresses or `TODO` strings (reuse `isRealUrl` and the existing helpers).
- **Analytics:** call `window.umami?.track(name, data)` only if it exists. Names: `district-enter` {district}, `panel-open` {panel}, `contact-email`, `contact-linkedin`, `contact-github`, `resume-download`.
- **Copy:** sentence case, no all-caps labels, no `→`, nothing below 14px.
- **Assets:** original or CC0 only. The town and cat are generated in code; no model files are added.

## Review Focus

1. **Thumb lands on the HUD while dragging, or a drag starts on the hotbar:** the cat must not move and the HUD must work. Pinned in Task 3 (`tap on HUD never produces a move intent`) and Task 8 (`hotbar tap does not move the cat` e2e).
2. **Tap-to-walk onto an unreachable spot** (inside a building, off the map, up a 2-block wall): the cat walks straight, stops at the obstacle and settles to idle. It never jitters or keeps trying forever. Pinned in Task 5 (`walk-to target times out when blocked`).
3. **Opening a panel mid-walk, or rotating the phone:** input stops at once (no runaway cat), and on resize the HUD and canvas re-fit without reloading. Pinned in Task 6 (`opening a panel clears the move intent`) and Task 9 (`resize keeps canvas full-viewport`).
4. **Falling off an edge or getting wedged:** a respawn at the nearest district within 2s of the cat's y dropping below −5. Pinned in Task 5 (`respawn below kill plane`).
5. **No WebGL, or a slow device:** show the fallback page, and the quality tier drops to Low without a crash. Pinned in Task 1 (`webgl unavailable shows fallback`) and Task 9 (`quality tier downgrades`).

---

## File Structure

```
app/play/page.tsx                 server page: metadata (pageMetadata '/play'), renders <PlayClient/>
components/play/PlayClient.tsx    'use client'; dynamic(() => import('@/world/Game'), { ssr: false }) + WebGL check + loading UI
world/
  Game.tsx                        'use client'; <Canvas> + <Physics> + scene + <Hud/>; owns the game root div
  logic/                          pure TS, no React/three imports
    layout.ts                     town grid, district bounds, spawn points, hops, slot positions
    districts.ts                  DistrictId, DISTRICTS (name, colour, phase), districtAt(x,z)
    slots.ts                      fillSlots(content) → placed items per district (+ overflow warnings)
    input.ts                      keyboard → MoveIntent; touch gesture classifier; screen→world direction
    movement.ts                   velocity from intent, auto-hop decision, walk-to steering, respawn rule
    catAnim.ts                    animation state machine (idle/walk/run/hop/sit/sleep/meow)
    occluders.ts                  which block groups sit between camera and cat
    quality.ts                    initial quality tier from device hints
    voxelMesh.ts                  voxels → instanced batches; voxels → merged collider boxes
  scene/                          R3F components (render only)
    Town.tsx  Cat.tsx  CameraRig.tsx  Sky.tsx  Interactables.tsx  TapTarget.tsx
  models/                         voxel builders for 3D (Voxel[] data, reuse lib/voxel)
    town.ts                       ground, buildings, props per district
    signs.ts                      sign/shop/build/tower voxel props for a placed item
  store.ts                        zustand game store
  hud/                            DOM overlay
    Hud.tsx  Nameplate.tsx  Hotbar.tsx  Prompt.tsx  Panel.tsx  Toast.tsx  ControlsCard.tsx  Settings.tsx
    panels/  IntroPanel.tsx  SkillPanel.tsx  ProjectPanel.tsx  ContactPanel.tsx  SignpostPanel.tsx
  analytics.ts                    track(name, data) wrapper
tests/unit/world/…                tests/e2e/play.spec.ts
```

---

### Task 1: Dependencies, `/play` route and client-only mount with WebGL fallback

**Files:**
- Modify: `package.json`
- Create: `app/play/page.tsx`, `components/play/PlayClient.tsx`, `world/Game.tsx` (placeholder canvas with ground plane), `tests/unit/play/route.test.tsx`, `tests/unit/no-3d-on-2d-pages.test.ts`, `tests/e2e/play.spec.ts`
- Do **not** add `/play` to `app/sitemap.ts` yet; that happens in Task 10.

**Interfaces:**
- Produces:
  - `PlayClient(): JSX.Element` renders `<div id="game-root" data-state="loading|ready|no-webgl">`.
  - `hasWebGL(): boolean`, exported from `components/play/PlayClient.tsx` for tests.
  - `Game(): JSX.Element` is the default export of `world/Game.tsx`.

- [ ] **Step 1:** `npm install three@^0.187.0 @react-three/fiber@^9.8.2 @react-three/drei@^10.7.9 @react-three/rapier@^2.2.0 @react-three/postprocessing@^3.2.2 postprocessing@^6.36 zustand@^5.1.0` and `npm install -D @types/three@^0.187.0`.
- [ ] **Step 2: Write failing tests.**
  - `no-3d-on-2d-pages.test.ts`: recursively read `app/page.tsx`, `app/resume/**`, `components/landing/**`, `components/resume/**`, `components/ui/**` and `components/contact/**`. Assert none contains `'@/world'`, `'three'`, `'@react-three/`, or `'zustand'`.
  - `route.test.tsx`: with `hasWebGL` mocked to false, `PlayClient` renders the text `Your browser can't show the 3D town.` and a link named `Read the résumé` (href `/resume`).
  - `play.spec.ts` › `play page mounts a canvas`: `/play` → `#game-root[data-state="ready"] canvas` is visible within 15s.
  - `play.spec.ts` › `webgl unavailable shows fallback`: use `page.addInitScript` to make `HTMLCanvasElement.prototype.getContext` return null for `webgl`/`webgl2`. Expect `[data-state="no-webgl"]` and the résumé link.
- [ ] **Step 3: Run** `npx vitest run tests/unit/play tests/unit/no-3d-on-2d-pages.test.ts`, expected FAIL.
- [ ] **Step 4: Implement.**
  - **`app/play/page.tsx`:** server component, metadata `pageMetadata({ title: 'Play', path: '/play', description: profile.pitch })`, renders `<PlayClient/>`. It is a full-viewport page with no SiteNav.
  - **`PlayClient`:** `'use client'`. Use `dynamic(() => import('@/world/Game'), { ssr: false, loading: Loader })`. The Loader is a static bevelled panel reading "Building the town…" with an indeterminate block bar. Run `hasWebGL()` in `useEffect` before mounting the Game.
  - **`Game`:** a full-viewport `<Canvas>` (`dpr={[1, 2]}`) with a moss ground plane. Set `data-state="ready"` via `onCreated`.
- [ ] **Step 5: Run** the unit tests and `npm run test:e2e -- --project=chromium tests/e2e/play.spec.ts`, expected PASS. Then run `npm run build` and confirm `/` and `/resume` are still static and their HTML loads no new chunk: compare the `<script src>` lists before and after.
- [ ] **Step 6: Commit** `feat(play): /play route, client-only game mount, webgl fallback`.

---

### Task 2: Town layout, districts and content slots (pure)

**Files:**
- Create: `world/logic/districts.ts`, `world/logic/layout.ts`, `world/logic/slots.ts`
- Test: `tests/unit/world/layout.test.ts`, `tests/unit/world/slots.test.ts`

**Interfaces:**
```ts
// districts.ts
export type DistrictId = 'rooftop' | 'market' | 'plaza' | 'exchange' | 'builds' | 'darkroom' | 'cafe' | 'lab' | 'tower';
export type District = { id: DistrictId; name: string; color: string; phase: 2 | 3; glyph: string };
export const DISTRICTS: District[]; // order = hotbar order: rooftop, plaza, market, exchange, builds, darkroom, cafe, tower (lab shown as 9th only when content.ai non-empty)
export function districtAt(x: number, z: number): DistrictId | null;
// layout.ts
export type Rect = { x0: number; z0: number; x1: number; z1: number };      // inclusive-exclusive, world blocks
export const TOWN: { size: { x: number; z: number }; districts: Record<DistrictId, Rect>; spawn: Record<DistrictId, [number, number, number]>; paths: Rect[] };
export const KILL_Y = -5;
// slots.ts
export type Placed =
  | { kind: 'intro'; district: 'rooftop'; pos: [number, number, number] }
  | { kind: 'skill'; district: 'market'; pos: [number, number, number]; size: 'large' | 'small'; skill: Skill }
  | { kind: 'project'; district: 'builds'; pos: [number, number, number]; project: Project }
  | { kind: 'signpost'; district: 'plaza'; pos: [number, number, number] }
  | { kind: 'contact'; district: 'tower'; pos: [number, number, number] };
export function fillSlots(content: Content): { placed: Placed[]; warnings: string[] };
```
- **Colours and glyphs:** district colours and glyphs come from mockup screen 4 / spec §7: rooftop `#C9A36A` R, market `#E8475F` M, plaza `#8E8AA0` P, exchange `#3FB8C9` E, builds `#B5523B` B, darkroom `#7A2A2A` D, cafe `#E0B040` C, lab `#4E8E8E` L, tower `#3C2F63` T.
- **Phases:** rooftop, market, plaza, builds and tower are phase 2; the rest are phase 3.

- [ ] **Step 1: Write failing tests.**
  - No two district rects overlap; every district rect lies inside `TOWN.size`.
  - Every phase-2 district is reachable from the rooftop spawn through `paths`: a flood fill over walkable cells (district rects ∪ paths) at ground level reaches each phase-2 district.
  - `districtAt(spawn.market)` is `'market'`, and a point outside every rect returns `null`.
  - **`fillSlots(content)`:**
    - places exactly one intro, one signpost and one contact
    - places one skill per skill, with the 4 `core` skills `size: 'large'` and the rest `'small'`
    - places one project per project
    - every position sits inside its district rect
  - **Overflow:** with 40 skills, `warnings` contains `market: 40 skills but only N slots`, and placed skills are capped at N.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/layout.test.ts tests/unit/world/slots.test.ts`, expected FAIL.
- [ ] **Step 3: Implement.**
  - **Map:** use the mockup screen 4 map as the guide: rooftop at the bottom, market above it, plaza in the centre, builds to the west, tower to the north. Phase-3 districts get their rects now but stay empty ground. Town size is about 48×40 blocks.
  - **Rooftop:** 3 blocks higher than the street, with a 1-block stair of crates so auto-hop can climb back up. The tower top is reached by a run of 1-block steps.
  - **Market:** large slots are 6×5-block shop plots, small slots are 3×3 stalls, with N ≥ 18 slots in total.
  - **Builds:** 3+ plots of 6×6.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit** `feat(play): town layout, districts and content slots`.

---

### Task 3: Input — keyboard and one-thumb touch (pure)

**Files:**
- Create: `world/logic/input.ts`
- Test: `tests/unit/world/input.test.ts`

**Interfaces:**
```ts
export type MoveIntent = { dir: [number, number]; run: boolean } | { walkTo: [number, number] } | null; // dir in screen space, |dir| ≤ 1
export function keysToIntent(pressed: ReadonlySet<string>): MoveIntent; // KeyW/ArrowUp → [0,-1] (up-screen), diagonals normalised; ShiftLeft/Right → run
export type TouchSample = { id: number; x: number; y: number; t: number };
export type Gesture = { type: 'tap'; x: number; y: number } | { type: 'drag'; origin: [number, number]; current: [number, number] } | { type: 'none' };
export function classifyTouch(start: TouchSample, now: TouchSample, ended: boolean): Gesture; // tap: ended && dist<10 && dt<250
export function stickVector(origin: [number, number], current: [number, number], radius = 48): { dir: [number, number]; run: boolean }; // clamp to unit; run when raw length > radius*1.25
export function screenDirToWorld(dir: [number, number], yawRad: number): [number, number]; // screen up = away from camera on the ground plane
export function isHudTarget(el: Element | null): boolean; // true if el or an ancestor has [data-hud]
```

- [ ] **Step 1: Write failing tests.**
  - `keysToIntent`:
    - `{'KeyW'}` → dir `[0,-1]`
    - `{'KeyW','KeyD'}` → dir ≈ `[0.7071,-0.7071]`
    - `{'KeyW','KeyS'}` → `null`
    - `{'ArrowLeft','ShiftLeft'}` → run true
  - `classifyTouch`:
    - a 5px move over 120ms, ended → tap
    - 12px → drag
    - 3px over 400ms, ended → drag (a long press is not a tap)
    - not ended → drag or none, never tap
  - `stickVector`:
    - a 24px offset at radius 48 → length 0.5, run false
    - a 100px offset → length 1, run true
  - `screenDirToWorld([0,-1], yaw)` points away from the camera for yaw = π/4. Test with a vector dot product.
  - `tap on HUD never produces a move intent`: `isHudTarget` is true for a child of `[data-hud]` and false for the canvas.
  - **One thumb:** no exported function requires a second touch id. Assert `classifyTouch` ignores samples whose id ≠ start.id by returning `none`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/input.test.ts`, expected FAIL.
- [ ] **Step 3: Implement** to the signatures (pure maths, no DOM except `isHudTarget`).
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit** `feat(play): keyboard and one-thumb touch input`.

---

### Task 4: Voxel → meshes and colliders, and the town geometry

**Files:**
- Create: `world/logic/voxelMesh.ts`, `world/models/town.ts`, `world/models/signs.ts`, `world/scene/Town.tsx`, `world/scene/Sky.tsx`
- Test: `tests/unit/world/voxelMesh.test.ts`, `tests/unit/world/town.test.ts`

**Interfaces:**
```ts
// voxelMesh.ts
export type Batch = { color: string; glow: boolean; matrices: Float32Array /* 16 per instance */; count: number; group?: string };
export function toBatches(voxels: Voxel[], opts?: { noise?: number; seed?: number }): Batch[]; // one batch per (colour after noise quantised to 8 shades, glow, group)
export type BoxCollider = { center: [number, number, number]; half: [number, number, number] };
export function mergeColliders(voxels: Voxel[]): BoxCollider[]; // greedy merge of solid unit voxels into boxes (x-runs, then z, then y)
// town.ts
export function townVoxels(placed: Placed[]): { voxels: Voxel[]; groups: Record<string, Voxel[]> }; // group = 'building:<id>' for occluder fading
// signs.ts
export function signVoxels(p: Placed): Voxel[]; // shop with glowing band in skill.color; build props reuse buildThumb(slug) scaled ×2; tower antenna + mailbox; signpost; intro sign 'HUSNY' via wordModel
```
- **Coordinates:** voxel `(x, y, z)` from lib/voxel maps to three.js `(x, z, y)` (the voxel z is up). Document this in `voxelMesh.ts`.

- [ ] **Step 1: Write failing tests.**
  - **`toBatches`:**
    - 3 voxels of 2 colours → 2 batches, with counts summing to 3
    - the matrix translation for voxel `(2,0,5)` is `(2.5, 5.5, 0.5)` (box centre, y-up)
    - glow voxels land in a separate batch
  - **`mergeColliders`:** a 4×1×1 bar → 1 box with half `[2,0.5,0.5]`; an L shape → 2 boxes; and the merged boxes cover exactly the input cells (count the cells).
  - **`townVoxels(fillSlots(content).placed)`:**
    - total voxel count < 60 000
    - batch count < 150 (the draw-call budget)
    - every phase-2 district has at least one glowing voxel (a sign band or lantern)
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/voxelMesh.test.ts tests/unit/world/town.test.ts`, expected FAIL.
- [ ] **Step 3: Implement.**
  - **`Town.tsx`:**
    - Render one `<instancedMesh>` per batch with `MeshLambertMaterial` (flat look) and emissive for glow batches.
    - Use `<RigidBody type="fixed" colliders={false}>` with a `<CuboidCollider>` per merged box.
    - Each building group gets its own mesh set, so Task 7 can fade it.
  - **`Sky.tsx`:** a dusk gradient (a background shader or a big sphere using sky-top `#5B4C9E` → `#6E5AA8` → `#F2A98A`), a hemisphere light, and a warm directional light. Lanterns get small point lights on High only.
- [ ] **Step 4: Run** the same command, expected PASS. Then run `npm run dev`, open `/play`, and screenshot the town at 1280×800 for the report.
- [ ] **Step 5: Commit** `feat(play): voxel instancing, merged colliders, town geometry`.

---

### Task 5: Cat controller — movement, auto-hop, walk-to, respawn, animation states

**Files:**
- Create: `world/logic/movement.ts`, `world/logic/catAnim.ts`, `world/scene/Cat.tsx`
- Test: `tests/unit/world/movement.test.ts`, `tests/unit/world/catAnim.test.ts`

**Interfaces:**
```ts
// movement.ts
export const SPEED = { walk: 3.2, run: 5.5 } /* blocks/s */; export const HOP = { maxStep: 1.05, impulse: 5.2, probe: 0.6 };
export function velocityFor(intent: MoveIntent, pos: [number, number], yawRad: number): [number, number]; // walkTo steers toward target, 0 within 0.25 blocks
export function shouldHop(groundAhead: number | null, footY: number, moving: boolean): boolean; // true when 0.2 < groundAhead-footY ≤ HOP.maxStep
export type WalkTo = { target: [number, number]; startedAt: number; lastProgressAt: number; bestDist: number };
export function walkToStatus(w: WalkTo, pos: [number, number], now: number): 'walking' | 'arrived' | 'blocked'; // blocked when no 0.1-block progress for 700ms
export function needsRespawn(y: number): boolean; // y < KILL_Y
// catAnim.ts
export type CatState = 'idle' | 'walk' | 'run' | 'hop' | 'sit' | 'sleep' | 'meow';
export function nextCatState(s: CatState, ev: { speed: number; grounded: boolean; idleFor: number; meow: boolean }): CatState; // sit after 10s idle, sleep after 30s
export function pose(state: CatState, t: number): { body: number; head: number; tail: number; legs: [number, number, number, number] }; // radians/offsets for the part rig
```

- [ ] **Step 1: Write failing tests.**
  - **`velocityFor`:**
    - dir `[0,-1]` at walk speed gives magnitude 3.2
    - run gives 5.5
    - walkTo a target 0.2 away gives `[0,0]`
  - **`shouldHop`:**
    - a 1-block step while moving → true
    - a 2-block wall → false
    - 0.1 → false
    - not moving → false
  - **`walk-to target times out when blocked`:** with no progress for 800ms → `'blocked'`; within 0.25 → `'arrived'`.
  - **`respawn below kill plane`:** `needsRespawn(-5.1)` is true and `needsRespawn(0)` is false.
  - **`nextCatState`:**
    - idle with speed 3 → walk
    - idle for 10s → sit; 30s → sleep
    - not grounded → hop
    - meow → meow, then back to idle the next tick when `meow: false`
  - **`pose`** is deterministic and its values stay within ±0.6 rad.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/movement.test.ts tests/unit/world/catAnim.test.ts`, expected FAIL.
- [ ] **Step 3: Implement.**
  - **Body:** `Cat.tsx` uses `<RigidBody type="kinematicPosition">` with a capsule (radius 0.3, half-height 0.25) and Rapier's `useRapier().world.createCharacterController(0.01)` with autostep (`maxHeight 0.5, minWidth 0.2`), snap-to-ground 0.3 and gravity −20.
  - **Hopping:** auto-hop probes ground height `HOP.probe` ahead with a downward ray and applies `HOP.impulse` when `shouldHop` is true. Space triggers the same hop when grounded.
  - **Visuals:** `catModel({x:0,y:0,z:0}, 0.5, content.cats[0].coat)` split into parts by voxel ranges (body, head, legs, tail). Each part is an instanced group animated via `pose()`. The cat faces its velocity, with a slerped yaw.
  - **Store:** expose `catPos` to the store at 10 Hz and as `data-cat="x,y,z"` on `#game-root`, rounded to 0.1, for e2e.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit** `feat(play): cat controller, auto-hop, walk-to, animation states`.

---

### Task 6: Game store, input wiring and camera rig with cutaway

**Files:**
- Create: `world/store.ts`, `world/logic/occluders.ts`, `world/logic/quality.ts`, `world/scene/CameraRig.tsx`, `world/scene/TapTarget.tsx`, `world/analytics.ts`
- Test: `tests/unit/world/store.test.ts`, `tests/unit/world/occluders.test.ts`, `tests/unit/world/quality.test.ts`

**Interfaces:**
```ts
// store.ts (zustand)
export type PanelId = { kind: Placed['kind']; key: string } | { kind: 'settings' } | null;
export type Quality = 'low' | 'high';
export type GameState = {
  intent: MoveIntent; setIntent(i: MoveIntent): void;
  nearby: Placed | null; setNearby(p: Placed | null): void;
  panel: PanelId; openPanel(p: Exclude<PanelId, null>): void; closePanel(): void; // openPanel clears intent
  district: DistrictId | null; visited: DistrictId[]; enterDistrict(d: DistrictId): { firstVisit: boolean };
  toast: { title: string; body: string } | null; dismissToast(): void;
  travelTo: DistrictId | null; requestTravel(d: DistrictId): void; // only if visited and phase 2
  meowAt: number; meow(): void;
  settings: { sound: boolean; quality: 'auto' | Quality; reducedMotion: boolean; showControls: boolean };
  quality: Quality; setQuality(q: Quality): void;
  catPos: [number, number, number];
};
export const useGame: UseBoundStore<StoreApi<GameState>>;
// occluders.ts
export function occludingGroups(camera: [number, number, number], target: [number, number, number], groups: Record<string, { min: [number, number, number]; max: [number, number, number] }>): string[]; // segment–AABB test
// quality.ts
export function initialQuality(h: { deviceMemory?: number; hardwareConcurrency?: number; isMobile: boolean; reducedMotion: boolean }): Quality; // low if mobile && (memory ≤ 4 || cores ≤ 4)
// analytics.ts
export function track(name: string, data?: Record<string, string>): void;
```

- [ ] **Step 1: Write failing tests.**
  - **`opening a panel clears the move intent`:** after `setIntent({dir:[0,-1],run:false})` then `openPanel(...)`, `intent` is null.
  - **`enterDistrict`:**
    - `enterDistrict('market')` the first time → `firstVisit` true, `visited` includes market, and the toast is `{ title: 'New place found', body: 'Market Street, 3 of 5' }` when 2 districts were already visited. The denominator is the number of phase-2 districts.
    - A second time → `firstVisit` false and the toast is unchanged.
    - Visiting all phase-2 districts sets the toast to `{ title: "You've seen the whole town", body: 'Say hi?' }`.
  - **`requestTravel`** is ignored for an unvisited or phase-3 district.
  - **Settings persistence:** settings are written to `localStorage['blocktown:settings']` inside try/catch. A throwing `localStorage` does not break the store (mock it to throw).
  - **`occludingGroups`:** a box between the camera and the target is returned; a box beside the segment is not.
  - **`initialQuality`:** mobile with 4 GB → low; desktop → high.
  - **`track`:** calls `window.umami.track` when present and no-ops (no throw) when absent.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/store.test.ts tests/unit/world/occluders.test.ts tests/unit/world/quality.test.ts`, expected FAIL.
- [ ] **Step 3: Implement.**
  - **`CameraRig.tsx`:**
    - A perspective camera with fov 30, pitch 40°, fixed yaw π/4, offset 18 blocks from the cat, damped follow (`lerp` factor 6·dt, or instant under reduced motion).
    - Every 100ms, compute `occludingGroups` and fade those building groups to opacity 0.25 (material `transparent` toggled per group). Restore them when clear.
  - **Input wiring in `Game.tsx`:**
    - `keydown`/`keyup` on window feed `keysToIntent`.
    - Pointer events on the canvas wrapper use one active pointer id. Any second pointer is ignored, never cancelled.
    - Skip the pointer if `isHudTarget(e.target)`.
    - A drag renders the floating square stick (DOM, `data-hud` excluded) at its origin and sets `intent` from `stickVector`.
    - A tap on the ground raycasts to the ground and sets `{walkTo}`, with `TapTarget.tsx` drawing a small pulsing block marker.
    - A tap on the cat mesh calls `meow()`.
    - A tap on a sign mesh opens its panel.
    - `pointercancel` and `blur` clear the intent.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit** `feat(play): game store, input wiring, follow camera with cutaway`.

---

### Task 7: Interactables, district tracking and fast travel

**Files:**
- Create: `world/scene/Interactables.tsx`
- Modify: `world/Game.tsx`, `world/scene/Cat.tsx`
- Test: `tests/unit/world/interact.test.ts`

**Interfaces:**
- Produces: `nearestInteractable(pos: [number, number], placed: Placed[], radius = 1.6): Placed | null`, exported from `world/logic/slots.ts`. It returns the closest placed item within the radius; ties go to the lower index.

- [ ] **Step 1: Write failing tests** for `nearestInteractable`: within radius → that item; two items → the nearer one; nothing in range → null.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/interact.test.ts`, expected FAIL.
- [ ] **Step 3: Implement.**
  - **Every frame (throttled to 10 Hz):**
    - `setNearby(nearestInteractable(catPos))`.
    - `const d = districtAt(catPos)`. When it changes, call `enterDistrict(d)`, and `track('district-enter', { district: d })` on the first visit.
  - **Interactables:** `Interactables.tsx` renders sign meshes as pointer targets (`onClick` → `openPanel` + `track('panel-open', { panel: kind })`).
  - **E/Enter:** opens the nearby panel.
  - **Fast travel:** when `travelTo` is set, fade to black over 250ms (instant under reduced motion), teleport the cat to `TOWN.spawn[d]`, fade in, then clear `travelTo`.
  - **Respawn:** when `needsRespawn`, teleport to the spawn of the last district entered.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit** `feat(play): interactables, district tracking, fast travel, respawn`.

---

### Task 8: HUD and panels (DOM)

**Files:**
- Create: `world/hud/{Hud,Nameplate,Hotbar,Prompt,Panel,Toast,ControlsCard,Settings}.tsx`, `world/hud/panels/{IntroPanel,SkillPanel,ProjectPanel,ContactPanel,SignpostPanel}.tsx`
- Modify: `app/globals.css` (HUD styles; reuse `.bevel`, `.btn`, `.keycap`, `.item-slot`)
- Test: `tests/unit/world/hud.test.tsx`; extend `tests/e2e/play.spec.ts`

**Interfaces:**
- Consumes: `useGame`, `DISTRICTS`, `content`, `ContactLinks` / `EmailLink` (reused for ContactPanel), `ItemSlot` (SkillPanel's item with its year count), `isRealUrl`.
- Produces: `Hud()` is the root, with `data-hud` on every interactive HUD element.

- [ ] **Step 1: Write failing tests** (RTL against a store seeded per test):
  - **`Nameplate`:** shows `Husny` and `Software engineer, AI engineer` on desktop. With `isMobile` it shows the chip `2 / 5` (visited / phase-2 count).
  - **`Hotbar`:**
    - 8 slots in `DISTRICTS` order, each a button labelled with the district name
    - phase-3 slots are disabled with the accessible name `<name> (opens later)`
    - the current district has `aria-current="location"`
    - visited slots have a tick
    - clicking a visited slot calls `requestTravel`
  - **`Prompt`:** with `nearby` set to a skill → a button `Read the NestJS sign`, with the keycap `E` on desktop and no keycap on touch.
  - **`Panel`:**
    - It is a `role="dialog"` with `aria-modal="true"`, labelled by its heading, and Esc closes it.
    - Focus moves to the dialog on open and back to `#game-root` on close.
    - The mobile variant has class `sheet`.
  - **Panel content:**
    - `SkillPanel` (NestJS) shows the `NestJS` heading, `3 years`, and its blurb.
    - `ProjectPanel` (this-site) shows the title, stack tags and a `Source code` link only for a real URL.
    - `ContactPanel` reuses ContactLinks (`Email me`, `LinkedIn`, `GitHub`) and skips the TODO résumé.
    - `IntroPanel` shows name, role, pitch and location.
    - `SignpostPanel` lists the districts with travel buttons for visited ones.
  - **`ControlsCard`:**
    - Desktop shows the keycaps W A S D, Space, E, M.
    - Touch shows exactly `Drag to walk · tap to go there · tap signs to read`.
    - Dismissing it writes `showControls:false`.
  - **No bad strings:** the whole HUD render contains no `TODO`, `+60` or `tel:`.
  - **e2e `hotbar tap does not move the cat`:** on the mobile project, read `data-cat`, tap a hotbar slot, wait 500ms, and `data-cat` is unchanged.
- [ ] **Step 2: Run** `npx vitest run tests/unit/world/hud.test.tsx`, expected FAIL.
- [ ] **Step 3: Implement** to match mockup screen 2 (desktop HUD).
  - **Mobile:** the one-thumb variant from spec §6.3/§6.4:
    - no action buttons
    - the Prompt floats above the cat's screen position (project `catPos` via the camera)
    - the hotbar collapses to a tap-to-open grid behind the "2 / 5" chip
    - panels are bottom sheets that can also be swiped down to close
  - **Top-right:** `Résumé` (link to `/resume`, keycap R) and `Contact` (opens ContactPanel).
  - **Settings (⚙):** sound, quality (Auto/Low/High), reduced motion, show controls.
  - **Text:** everything ≥ 14px, sentence case.
- [ ] **Step 4: Run** the same command plus `npm run test:e2e -- --project=mobile tests/e2e/play.spec.ts`, expected PASS.
- [ ] **Step 5: Commit** `feat(play): hud, hotbar, prompts and sign panels`.

---

### Task 9: Quality tiers, performance, reduced motion and end-to-end play tests

**Files:**
- Modify: `world/Game.tsx`, `world/scene/*`
- Create: `scripts/measure-play-bundle.mjs`
- Extend: `tests/e2e/play.spec.ts`

- [ ] **Step 1: Write failing e2e tests** (both projects unless noted; wait for `[data-state="ready"]`):
  - `keyboard moves the cat` (chromium): read `data-cat`, hold `KeyW` for 600ms, and the position changes by more than 1 block.
  - `one-thumb drag moves the cat` (mobile): one touch drag from the centre 80px upward, held 600ms → position changes. No second touch is ever dispatched in this test.
  - `tap to walk` (mobile): a tap 120px right of centre → within 3s the position moves toward it (distance to the tap's world point decreases).
  - `reading a sign` (chromium): fast-travel to Market Street via the hotbar after first walking there, or use the dev-only `?spawn=market` query param (honoured only when `NODE_ENV !== 'production'` or `NEXT_PUBLIC_E2E=1`). Walk into a shop, press `E`, a dialog with a skill name opens, and `Escape` closes it.
  - `resize keeps canvas full-viewport`: set the viewport to 800×600, then 375×812 → the canvas bounding box equals the viewport and `data-state` is still ready.
  - `reduced motion`: with `reducedMotion: 'reduce'`, opening a panel shows it immediately (no transition: computed `transition-duration` is `0s`).
  - `quality tier downgrades` (chromium): with `?fps=10` (dev/E2E only, forcing `PerformanceMonitor`'s decline path), `#game-root` gets `data-quality="low"` within 5s.
- [ ] **Step 2: Run** `npm run test:e2e -- tests/e2e/play.spec.ts`, expected FAIL for the new tests.
- [ ] **Step 3: Implement.**
  - **Quality:** drei `PerformanceMonitor` (`onDecline` → `setQuality('low')`), with the initial tier from `initialQuality`.
  - **Low:** dpr ≤ 1.5, no shadows, no bloom, no point lights.
  - **High:** one soft directional shadow (2048 map on desktop only) and `<EffectComposer><Bloom luminanceThreshold={0.9} intensity={0.6}/></EffectComposer>`.
  - **Reduced motion:** honoured from `matchMedia` and the setting.
  - **Hooks:** `data-quality` on `#game-root`; the `?spawn=` and `?fps=` hooks behind the E2E guard.
- [ ] **Step 4: Bundle budget.**
  - `scripts/measure-play-bundle.mjs` builds, then sums the gzip size of every JS and wasm file referenced by `/play`'s HTML plus the chunks loaded by `world/Game`. Read them from `.next/` manifests, or by fetching `/play` with Playwright and recording `response.body()` sizes.
  - Expected: ≤ 3 MB. Print the total and the 5 biggest files.
  - Also confirm `/` and `/resume` are unchanged in script count.
- [ ] **Step 5: Manual perf note.** Run `npm run build && npm start`, open `/play` in Chrome desktop, and record FPS and draw calls (`renderer.info.render.calls`, logged once in dev) in the report. Expected: ≥ 55 fps and ≤ 150 calls.
- [ ] **Step 6: Run** the full gate `npm run lint && npm run typecheck && npm test && npm run test:e2e`, expected PASS.
- [ ] **Step 7: Commit** `feat(play): quality tiers, reduced motion, e2e play tests, bundle budget`.

---

### Task 10: Turn it on — Play buttons, sitemap, docs

**Files:**
- Modify: `content/features.ts` (`play: true`), `app/sitemap.ts` (add `/play`), `README.md` (Play section, controls, roadmap ✅ Phase 2), spec §11 (mark Phase 2 done; note any layout changes made)
- Test: update `tests/unit/landing/Hero.test.tsx`, `tests/unit/seo/sitemap.test.ts`, `tests/e2e/landing.spec.ts`

- [ ] **Step 1: Write failing tests.**
  - The landing shows `Play as my cat` (href `/play`, `data-umami-event="play-start"`) as the lantern button, with `Read the résumé` switched to stone.
  - `/resume` shows `Play as my cat`.
  - `sitemap()` includes `/play`.
  - e2e: clicking `Play as my cat` on `/` reaches `/play` with a ready canvas.
- [ ] **Step 2: Run** the tests, expected FAIL.
- [ ] **Step 3: Implement.**
  - **Landing Play button:** on the landing, `Play as my cat` shows a block progress bar while it prefetches the 3D bundle (spec §5.1).
    - Implement it as a small client island `components/landing/PlayButton.tsx` that calls `import('@/world/Game')` on `requestIdleCallback`. It is the **only** client JS added to `/`.
    - Update `no-3d-on-2d-pages.test.ts` to allow exactly this file, and assert the landing's other files are still clean.
    - Before the bundle is ready, the button is a normal link to `/play`.
- [ ] **Step 4: Run** the full gate, expected PASS. Lighthouse on `/` must still score Performance ≥ 90 (desktop and mobile).
- [ ] **Step 5: Commit** `feat(play): open the town — play buttons, sitemap, docs`.
