# Cat Yard Landing, Teal Dusk and Résumé Refresh: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the landing page's HUSNY sign with an animated cat yard under a teal dusk sky. Apply Teal dusk across the whole site (including `/play`). Make `/resume` faster to scan.

**Architecture:** Everything on `/` and `/resume` stays server-rendered with zero new client JS.
- **Scenes:** voxel scenes render through `renderIsoSvg` into stacked SVG layers that share one viewBox. All motion is CSS keyframes that the existing global reduced-motion rule switches off.
- **Cats:** walking cats are lane wrappers translated along the isometric +x vector. Each cat has two pre-rendered frames, one facing east and one facing west. Legs, tail and eyes animate through per-part classes emitted by `catModel`.
- **Colours:** the palette change is a token remap in `app/globals.css`, plus the few hard-coded colours in the OG image, the 3D sky and the town voxels.

**Tech Stack:** Next.js 16 App Router (read `node_modules/next/dist/docs/` before touching Next APIs), React 19, Tailwind 4, TypeScript, Vitest + Testing Library, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-02-cat-yard-and-teal-design.md`.

**Mockup:** `docs/superpowers/mockups/landing-motion.html`. View it with the `mockups` launch config at `http://localhost:3300/landing-motion.html`.
- **Generator:** `docs/superpowers/mockups/gen-landing-motion.mjs`. It is the source of truth for the yard's voxel coordinates, lane numbers, cloud shapes, skyline, palette values and keyframes. Port from it rather than redesigning.

## Global Constraints

- **Client JS:** no new client JS on `/` or `/resume`. `PlayButton` stays the only island on `/`. `tests/unit/no-3d-on-2d-pages.test.ts` must keep passing.
- **Motion:**
  - Animate only `transform` and `opacity`. The one exception is the skyline windows' fill change, which runs once.
  - No animated `filter` on moving cats.
  - `will-change: transform` only on the three cloud layer wrappers.
- **Reduced motion:** the global rule in `app/globals.css` (`animation: none !important`) must leave every element visible and sensible:
  - cats sit at their lane start, facing east (frame B hidden)
  - windows are lit
  - the copy is visible
  - nothing depends on an `opacity: 0` start state that an animation fills in
- **Contrast:**
  - Cream body text needs 4.5:1 or better on whatever sits behind it.
  - Never use `dim` on panel-hi or on any sky.
  - Never put cream text on the peach horizon.
  - No cloud may pass behind the landing copy.
- **Type:** Jersey 15 (display) and IBM Plex Mono (body). Nothing under 14px. Sentence case.
- **Content:**
  - Cats come only from `content/cats.ts`, and there are no placeholder cats.
  - The landing page shows at most 3 cats on desktop and 1 at ≤860px.
- **Privacy:** never render a phone number or street address. The email stays entity-encoded through `EmailLink`.
- **Lighthouse on `/`:** desktop 100 and mobile ≥ 95. There must be no layout shift: scene layers are absolutely positioned inside a box sized by the base SVG.
- **Hero HTML:** the landing hero's inline SVG stays under about 60 KB.
- **Do not touch:** `scripts/github-profile/` (owner's uncommitted work), `content/cats.ts` (owner edited the name), `package.json` (owner's uncommitted edit).
- **Tests:** tests that assert old hex values or old copy are updated, never deleted.

## Review Focus

1. **Zero cats.** If `content.cats` is empty, the yard renders with no lanes, no perch cat and no empty name tags, and `/` does not throw. The test is in Task 4.
2. **Long cat names at 360px.** A 30-character cat name must not cause horizontal scroll or overflow the scene. Name tags get `max-width` plus an ellipsis. The test is in Task 4 (unit, with the CSS rule); the existing 360px e2e test guards the page.
3. **An ongoing role (no `end`).** The company group shows "Present", and the fintech-years chip counts up to the current month without crashing. The test is in Task 7.
4. **Same-company roles that are not adjacent** (A, B, A, newest first). Only consecutive roles at one company are grouped, so the order never scrambles. The test is in Task 7.
5. **Reduced motion on `/`.** With `prefers-reduced-motion: reduce`:
   - every cat's frame B is hidden and frame A is visible
   - the name tags are visible
   - the copy is visible

   The e2e test is in Task 9.

---

### Task 1: Cat model without the bell, with facing, sleeping and part tags

**Files:**
- Modify: `lib/voxel/models/cat.ts`, `content/types.ts:18`, `content/validate.ts` (no code change expected; it iterates coat keys)
- Test: `tests/unit/voxel/models.test.ts`, `tests/unit/content/validate.test.ts:63`, `tests/unit/resume/sections.test.tsx:91`

**Interfaces:**
- Produces:
  - `type CatCoat = { base: string; light: string; stripe: string; muzzle: string; eyes: string; collar: string }`. The `bell` field is removed.
  - `type CatOptions = { facing?: 'east' | 'west'; sleeping?: boolean; parts?: boolean }`
  - `catModel(origin: Origin, scale: 1 | 0.5 = 1, coat: CatCoat = DEFAULT_COAT, opts: CatOptions = {}): Voxel[]`
- When `parts` is true, voxels carry `cls` tokens from this set:
  - `cat-leg-a`: local legs (0,0) and (4,2)
  - `cat-leg-b`: legs (0,2) and (4,0)
  - `cat-tail`: tail voxels
  - `cat-tail-tip`: tail voxels whose local z is 5 or more; these also carry `cat-tail`
  - `cat-eye`: eye voxels, but only when the cat is not sleeping
- `facing: 'west'` mirrors local x as `x → 6 − x` before scale and origin are applied.
- `sleeping: true` turns the eyes into `coat.stripe` with no `glow`.
- `DEFAULT_COAT.collar` becomes `#0E171B`.

- [ ] **Step 1: Write the failing tests** in `tests/unit/voxel/models.test.ts`:
  - `catModel has no bell`: no voxel at local (8,1,1), and no voxel with colour `#E7ECEF`. Replace the old `toHaveLength(1)` bell assertion and update the collar assertion to `#0E171B`.
  - `catModel west mirrors x`: `catModel(o, 1, undefined, { facing: 'west' })` has eyes at x = −1 and its tail at x ≥ 7.
  - `catModel sleeping closes the eyes`: there are no `glow` voxels, and two voxels at the eye positions are coloured `DEFAULT_COAT.stripe`.
  - `catModel parts tags`:
    - exactly 2 `cat-leg-a` and 2 `cat-leg-b`
    - 4 voxels contain `cat-tail`, and 1 contains `cat-tail-tip`
    - 2 `cat-eye`
    - no `cls` at all when `parts` is false
- [ ] **Step 2: Run** `npx vitest run tests/unit/voxel/models.test.ts`. Expect the new tests to fail.
- [ ] **Step 3: Implement.**
  - Drop the bell from `catModel` and `CatCoat`.
  - Remove `bell` from the coat fixtures in the validate and sections tests.
  - The `heroScene` and `catPortrait` call sites keep working unchanged.
- [ ] **Step 4: Run** `npx vitest run` and `npm run typecheck`. Expect everything to pass. `world/scene/Cat.tsx` compiles unchanged.
- [ ] **Step 5: Commit** with `feat(voxel): cat without the bell; facing, sleeping and part tags`.

### Task 2: Teal dusk palette everywhere

**Files:**
- Modify:
  - `app/globals.css` (the @theme tokens and every hard-coded colour listed in spec §8.1)
  - `app/opengraph-image.tsx:34,44,49`
  - `world/scene/Sky.tsx:8-10,117`
  - `world/models/town.ts`, `world/models/signs.ts`, `world/logic/districts.ts`
  - `world/hud/Hotbar.tsx`, `world/hud/Panel.tsx` (where they hard-code purples)
  - `lib/voxel/models/scenes.ts` (stone greys)
  - `content/skills.ts` (the Atlassian colour becomes `#2684FF`)
- Test: every test that asserts an old hex value (`grep -rn` the old values listed in spec §8.1 under `tests/`), plus `tests/e2e/landing-contrast.spec.ts`

**Interfaces:**
- Produces:
  - The new Tailwind tokens `--color-sky-mid: #2c6a70` and `--color-glow: #ffb98a`.
  - The existing token names stay. `plum`, `plum-hi` and `plum-lo` keep their names but take the teal values. Do not rename them.

- [ ] **Step 1: Update the colour-asserting tests to the new values from spec §8.1.**
  - Add a unit test in `tests/unit/seo/page-metadata.test.ts`, or a new `tests/unit/theme.test.ts`.
  - The test reads `app/globals.css`, asserts that `--color-sky-top: #163a48` and `--color-sky-mid: #2c6a70` are present, and asserts that none of `#5b4c9e`, `#6e5aa8`, `#2e2340` or `#1b1424` appear (case-insensitive).
- [ ] **Step 2: Run** `npx vitest run`. Expect the theme test and the updated hex tests to fail.
- [ ] **Step 3: Apply the remap exactly as in spec §8.1:**
  - the tokens
  - the stone bevels
  - the well, well-hi, page background and muted-text values (tokenise them as `--color-well`, `--color-well-hi`, `--color-page` and `--color-muted`)
  - every sky gradient becomes `top 0%, sky-mid 72%, bottom 100%`
  - the OG image
  - `Sky.tsx`, where TOP/MID and the hemisphere colour become `#A9D4DC`
  - the town's purple voxels
  - the stone family in `scenes.ts`, `signs.ts`, `town.ts` and `districts.ts`
  - the Atlassian colour
- [ ] **Step 4: Run the full checks.** Run `npx vitest run`, `npm run typecheck` and `npm run lint`. Then run `npx kill-port 3000` followed by `npx playwright test tests/e2e/landing-contrast.spec.ts tests/e2e/a11y.spec.ts tests/e2e/resume.spec.ts`. Expect everything to pass.
- [ ] **Step 5: Commit** with `feat(theme): teal dusk palette across the site, OG image and the town`.

### Task 3: Yard scene model and shared-viewBox rendering

**Files:**
- Modify: `lib/voxel/iso-svg.ts`
- Create: `lib/voxel/models/yard.ts`
- Test: `tests/unit/voxel/iso-svg.test.ts`, `tests/unit/voxel/yard.test.ts`

**Interfaces:**
- Produces, in `iso-svg.ts`:
  - `type ViewBox = { x: number; y: number; w: number; h: number }`
  - `isoBounds(voxels: Voxel[], unit = 14, pad = 10): ViewBox`. This is the same computation `renderIsoSvg` uses today.
  - `IsoOptions.viewBox?: ViewBox`. When it is set, the SVG uses it verbatim instead of the computed one. When it is set, the output also carries `preserveAspectRatio="xMidYMax meet"`.
- Produces, in `yard.ts` (port the coordinates from `gen-landing-motion.mjs`, sections "the cat yard", "back props", "front props" and "lamps"):
  - `type YardLayers = { base: Voxel[]; back: Voxel[]; front: Voxel[]; yarn: Voxel[]; lamps: Voxel[] }`
  - `yardScene(): YardLayers`. The red yarn voxels carry `cls: 'yarn'`, and the lantern voxels carry `cls: 'vox-lantern'`.
  - `type Lane = { x: number; y: number; z: number; travel: number; dur: number; delay: number }`
  - `YARD_FRONT_LANE: Lane = { x: 4, y: 11, z: 1, travel: 22, dur: 40, delay: -2 }`
  - `YARD_MID_LANE: Lane = { x: 20, y: 5, z: 1, travel: -10, dur: 47, delay: -20 }`
  - `YARD_PERCH = { x: 3, y: 1, z: 10 }`
  - `yardViewBox(): ViewBox`. This is the union of all layers, the perch cat, and each lane's cat at both ends, with 30 units of extra headroom on top for the name tags.
  - `yardMini(coat?: CatCoat): Voxel[]`. It is a still yard for `/resume`: the deck, the cat tree, one box, the red yarn, and one sitting cat from `catModel` (no parts) on the grass. It has no animation classes.
  - `catNap(coat?: CatCoat): Voxel[]`. It is `catModel` with `sleeping: true` and `parts: true`, on a 10×4 cushion slab.

- [ ] **Step 1: Write the failing tests.**
  - `renderIsoSvg uses a given viewBox`: the output contains `viewBox="1 2 3 4"` for `{x:1,y:2,w:3,h:4}`, and `isoBounds` equals the viewBox `renderIsoSvg` computes without the option.
  - In `yard.test.ts`, each of the following should hold:
    - every layer is non-empty
    - no lane path, meaning the cat's footprint at every integer step from start to start+travel at the lane's y..y+2, overlaps any voxel in `back` or `front` at the same (x, y)
    - the perch cat sits on the bed: there is a voxel at z = 9 under every perch-cat x
    - `yardViewBox()` contains `isoBounds` of every layer
    - `yardMini()` has no `cls`
    - `catNap()` has no glow
- [ ] **Step 2: Run** `npx vitest run tests/unit/voxel`. Expect the new tests to fail.
- [ ] **Step 3: Implement** both files.
- [ ] **Step 4: Run** `npx vitest run tests/unit/voxel`. Expect everything to pass.
- [ ] **Step 5: Commit** with `feat(voxel): cat yard scene, lanes and shared viewBox rendering`.

### Task 4: Landing cat yard component and hero copy

**Files:**
- Create: `components/landing/CatYard.tsx`, `components/landing/yardMotion.ts`
- Modify: `components/landing/Hero.tsx`, `app/globals.css` (the landing section; remove the dead `vox-cat`, `vox-tail` and `vox-hop` rules only if nothing else uses them, and `heroScene` still does in the OG image, which doesn't need CSS)
- Test: `tests/unit/landing/Hero.test.tsx`, `tests/unit/landing/CatYard.test.tsx`

**Interfaces:**
- Consumes: `yardScene`, `yardViewBox`, the lanes and `YARD_PERCH` (Task 3); `catModel` with options (Task 1); `renderIsoSvg` with `viewBox` (Task 3).
- Produces:
  - `CatYard({ cats }: { cats: Cat[] })`, a server component.
  - `legKeyframes(name: string, phase: 0 | 1): string` in `yardMotion.ts`. It returns 101 stops, 0% to 100%, with translateY(-3px) on alternating percents only inside the walk windows 0–35% and 50–85%.
  - `laneOffset(travel: number, vb: ViewBox, unit = 14): { sx: string; sy: string }`. It returns percentages of the scene box as strings with three decimals and a `%`.

Structure, following the mockup DOM. It is one `<div class="yard" role="img" aria-label=…>` with these children, all `aria-hidden` except the wrapper:

1. the base SVG, in normal flow, which sizes the box
2. `.yard-layer.back`
3. the perch slot
4. the mid lane
5. `.yard-layer.front`
6. `.yard-layer.yarn`
7. the front lane
8. `.yard-layer.lamps`

How cats are placed:
- Cats map in content order to slots: `cats[0]` goes to the front lane, `cats[1]` to the perch, `cats[2]` to the mid lane. Ignore any cats beyond 3.
- Each lane holds `.frame-a` (facing the lane direction) and `.frame-b` (facing the opposite way). Both are `renderIsoSvg(catModel(laneOrigin, 1, coat, { facing, parts: true }), { viewBox })`.
- Each lane also holds a `.nametag` span positioned at the projected point (lane.x+3, lane.y+1, lane.z+7) as left/top percentages.
- The leg keyframes are emitted once in a `<style>` element inside `CatYard`. This is server-rendered CSS, not JS.

Other rules:
- The aria-label is `"A little cat yard at dusk, with a cat tree, boxes and yarn, where ${names} play"`. The names are joined with "and". With no cats the label is `"A little cat yard at dusk, with a cat tree, boxes and yarn"`.
- The hero copy, in order:
  - `.landing-hello` "Hi, I'm"
  - the h1 with the full name
  - `<p class="landing-role">{profile.role}</p>`
  - the pitch
  - the CTAs, unchanged
- Copy rises in with a 0–400 ms stagger. The base state stays visible because reduced motion removes the animation.
- CSS ports the mockup's keyframes: `walk`, `hop`, `face-a`, `face-b`, `tail`, `tailtip`, `blink`, `breathe`, `zzz`, `tag`, `roll` and `pulse`. Tag rules:
  - `cats[0]`'s tag is always visible.
  - The other tags show only during the pauses.
  - The perch cat's tag shows on hover.
- Name tags get `max-width: 40vw; overflow: hidden; text-overflow: ellipsis`.
- At ≤860px, hide the perch and mid slots.

- [ ] **Step 1: Write the failing tests.**
  - In `CatYard.test.tsx`:
    - With one cat named "Lonnie Lorrem", there is 1 `.yard-lane`, no `.yard-perch`, the name tag text is "Lonnie Lorrem", and the img name contains "Lonnie Lorrem".
    - With 4 cats, there are 2 lanes plus 1 perch, and the 4th name is absent.
    - With 0 cats, there are no lanes, perch or `.nametag`, it renders without throwing, and the label is the no-cat one.
    - A 30-character name renders inside `.nametag`.
    - `legKeyframes('legA', 0)` contains `0%{`, contains `100%{`, and contains no `translateY(-3px)` stop between 35% and 49%.
  - In `Hero.test.tsx`:
    - Replace the "HUSNY built from blocks" art test with "renders the cat yard with a label".
    - Add "shows the role under the name", where the role is the h1's next sibling and its text equals `profile.role`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/landing`. Expect the new tests to fail.
- [ ] **Step 3: Implement** `yardMotion.ts`, `CatYard.tsx`, the `Hero.tsx` changes and the CSS.
- [ ] **Step 4: Run** `npx vitest run` and `npm run typecheck`. Expect everything to pass. Check the HTML size of the yard markup: render `<CatYard cats={content.cats}/>` to a string in a test and assert its length is under 60_000.
- [ ] **Step 5: Commit** with `feat(landing): cat yard with walking, napping and wandering cats`.

### Task 5: Living teal sky on the landing page

**Files:**
- Modify: `components/ui/SkyBackdrop.tsx`, `app/globals.css`
- Create: `components/landing/SkyLife.tsx`
- Test: `tests/unit/landing/SkyLife.test.tsx`, `tests/e2e/landing-contrast.spec.ts:68-75`

**Interfaces:**
- Produces:
  - `SkyLife()`, a server component.
  - `SkyBackdrop({ children, className, life = false })`. When `life` is true it renders `SkyLife` behind the content.
  - The current 2-cloud, 3-star markup stays for `life = false`.
  - `app/page.tsx` passes `life`.

What `SkyLife` renders, all `aria-hidden`:
- a `.sky-glow` horizon glow, opacity 0.18 to 0.34 over 20 s, alternating
- 13 `.sky-star` elements, positioned as in the generator (`left = (i*37+11)%97`, `top = (i*23+5)%34`, twinkle 3–6 s)
- three `.sky-clouds` layers: far, mid and near
  - Each layer is 200% wide and holds two identical strips, animating `translate3d(-50%)` linearly.
  - far: 140 s, opacity 0.5
  - mid: 95 s, opacity 0.7
  - near: 60 s, opacity 0.85
  - The clouds are voxel SVGs from the generator's `cloud()` shapes.
- two `.sky-bird` elements, each crossing in about 40 s
- a `.sky-skyline` along the bottom: 26 houses laid along x = −y in `#141018`, at layer opacity 0.5, with `win` windows that light once, staggered
- 7 `.sky-fly` fireflies

Placement rules:
- **Desktop:** cloud layers occupy only the top 28% band of the sky, so no cloud passes behind `.landing-copy`.
- **≤860px:** the near layer is hidden. The far and mid layers are confined to a band inside `.landing-scene` above the yard, behind the yard and below the copy. Implement this by rendering a second small `SkyClouds` strip inside the scene wrapper that shows only at ≤860px, while the sky-level strips are hidden there.

- [ ] **Step 1: Write the failing tests.**
  - In `SkyLife.test.tsx`:
    - 13 stars
    - 3 cloud layers, each with exactly 2 strips
    - 2 birds
    - at least one `polygon.win`
    - every child is `aria-hidden`
  - Rewrite the e2e test `clouds are hidden on narrow screens where copy fills the sky` as `no cloud overlaps the copy`. At 1280×800 and 360×740, take the bounding box of `.landing-copy` and assert that no visible `.cloud` rect intersects it, sampling at 0 s, 5 s and 10 s.
- [ ] **Step 2: Run** `npx vitest run tests/unit/landing/SkyLife.test.tsx`. Expect it to fail.
- [ ] **Step 3: Implement** `SkyLife`, the `SkyBackdrop` prop and the CSS.
- [ ] **Step 4: Run** `npx vitest run`, then `npx kill-port 3000`, then `npx playwright test tests/e2e/landing-contrast.spec.ts tests/e2e/landing.spec.ts`. Expect everything to pass, with the cream copy at 4.5:1 or better.
- [ ] **Step 5: Commit** with `feat(landing): drifting voxel clouds, stars, birds, fireflies and a skyline`.

### Task 6: Résumé header, section nav and fact strip

**Files:**
- Create: `components/resume/ResumeNav.tsx`, `components/resume/facts.ts`
- Modify: `components/resume/ResumeHero.tsx`, `content/profile.ts` (intro only), `app/resume/page.tsx`, `app/globals.css`
- Test: `tests/unit/resume/hero.test.tsx`, `tests/unit/resume/facts.test.ts`

**Interfaces:**
- Produces:
  - `ResumeNav()`, a `<nav aria-label="Résumé sections">`. It has a plain `<a href="/">` reading "Home" (with an eslint-disable for `no-html-link-for-pages`, as today), then `#quests` "Experience", `#inventory` "Skills", `#builds` "Projects" and `#contact` "Contact".
  - `factChips(c: Pick<Content, 'roles' | 'skills' | 'profile'>, now = new Date()): string[]`. It returns `[`${years} yrs in fintech`, core skill names joined with ' · ', profile.location, 'Open to roles']`.
  - `years` is Math.round of the months from the earliest `start` to the latest `end`, divided by 12. A missing `end` counts up to `now`.
- `ResumeHero` layout:
  - h1 is `profile.name`
  - `<p class="qhero-role">{profile.role} · {profile.location}</p>`
  - `<blockquote class="qhero-quote">{profile.headline}</blockquote>`
  - `<p>{profile.intro}</p>`
  - `<ul class="qhero-facts">` with the chips
  - the CTAs, unchanged
  - the hero art becomes `<IsoArt voxels={yardMini(cats[0]?.coat)} label="A little cat yard in blocks" />`, which needs `cats` as a new prop
  - the old `.qhero-id` link is removed
- The new `profile.intro` is exact copy, with the comment `// Proposed copy: Husny to confirm.`:
  > Full-stack software engineer with 3 years in fintech and crypto. I build reliable payment and ledger systems end to end, from React and React Native front ends to Laravel and NestJS back ends.
- The `/resume` hero shows the short intro only. `profile.pitch` stays on the landing page, because on `/resume` it would repeat the intro almost word for word. This is the plan's call; the owner can veto it.

- [ ] **Step 1: Write the failing tests.**
  - `factChips` on the shipped roles at `now = 2026-12-02` returns `'3 yrs in fintech'` first. Sep 2023 to May 2026 is 32 months, which rounds to 3.
  - The core chip is exactly `'React · React Native · Laravel · NestJS'`.
  - A role with no `end` at `now = 2027-09-01` yields `'4 yrs in fintech'`.
  - `ResumeHero`:
    - h1 text equals `Husny Musharraf`
    - the role line is visible
    - there are 4 chips
    - there is no link whose name contains "software engineer in"
  - `ResumeNav` has the 5 links with the hrefs above.
- [ ] **Step 2: Run** `npx vitest run tests/unit/resume`. Expect the new tests to fail.
- [ ] **Step 3: Implement.** Render `<ResumeNav />` before `<main>` in `app/resume/page.tsx`.
- [ ] **Step 4: Run** `npx vitest run` and `npm run typecheck`. Expect everything to pass.
- [ ] **Step 5: Commit** with `feat(resume): name-first header, role line, fact strip and section nav`.

### Task 7: Experience grouped by company, Education section, order and copy

**Files:**
- Modify:
  - `components/resume/QuestLog.tsx`, `components/resume/format.ts`
  - `components/resume/Achievements.tsx`, which becomes part of the Education section
  - `components/resume/ContactBlock.tsx`
  - `app/resume/page.tsx`
  - `content/contact.ts` (delete the `resumeUrl` line)
  - `app/globals.css`
- Create: `components/resume/Education.tsx`
- Test: `tests/unit/resume/sections.test.tsx`, `tests/unit/resume/format.test.ts`

**Interfaces:**
- Produces:
  - `groupRoles(roles: Role[]): Array<{ company: string; start: string; end?: string; roles: Role[] }>`. It groups consecutive roles at the same company only, keeping newest-first order.
  - `rangeLabel(start: string, end?: string): string`, e.g. `'Sep 2023 to May 2026'` or `'Jan 2025 to Present'`.
  - `Education({ education, achievements }: { education: Education[]; achievements: Achievement[] })`.
- Headings use the kicker pattern: `<h2 className="qh">Experience <span className="qh-kicker">Quest log</span></h2>`. The accessible name is the full text, which is fine.

What renders:
- **Experience:** one `Bevel` per company group. Its header is `<h3>{company}</h3>` with `rangeLabel(group.start, group.end)`. Each role inside is an `<h4>` title with `rangeLabel(role.start, role.end)`.
  - The first 3 highlights show as a list.
  - The rest go in `<details><summary>Show more</summary><ul>…</ul></details>`. There is no `<details>` when a role has 3 or fewer highlights.
- **Education:** `<h2>Education <span class="qh-kicker">Achievements</span></h2>`, id `education`.
  - One row per school: `school`, then `degree, start–end`, then `grade`.
  - Below that, the achievements as one line each: glyph, **title**, then detail.
- **Page order:**
  1. Hero
  2. Experience
  3. Skills
  4. Projects
  5. AI
  6. Education
  7. Cats
  8. Media
  9. Contact
- **Contact copy:** "Open to software and AI engineering roles. I work in English and Malay."
- **Text size:** `.qrole li` and its body text go to 16px.

- [ ] **Step 1: Write the failing tests.**
  - `groupRoles` on the shipped roles returns 1 group spanning `2023-09` to `2026-05` with 2 roles.
  - `groupRoles` on companies [A, B, A] returns 3 groups in that order.
  - `rangeLabel('2025-01')` is `'Jan 2025 to Present'`.
  - The QuestLog shows "Clarity Techworks" once, shows "Sep 2023 to May 2026", and has `details` only for roles with more than 3 highlights. Both shipped roles qualify, so there are 2 `details`.
  - Education renders "Universiti Teknologi Malaysia", "BSc Computer Science" and "CGPA 3.97", plus the 3 achievement titles.
  - The `ResumePage` headings test is updated to the new h2 texts.
  - The contact text matches `/Open to software and AI engineering roles/`.
  - `content.contact.resumeUrl` is undefined.
- [ ] **Step 2: Run** `npx vitest run tests/unit/resume`. Expect the new tests to fail.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run` and `npm run typecheck`. Then run `$env:RELEASE='1'; $env:NEXT_PUBLIC_SITE_URL='https://munshyn.com'; npx vitest run tests/unit/content/release.test.ts`. It is expected to still fail only on the Vue app's live-URL TODO in `projects.ts`. Confirm that `resumeUrl` is no longer listed.
- [ ] **Step 5: Commit** with `feat(resume): company-grouped experience, education section, clearer order and copy`.

### Task 8: Grouped skills, accessible core marker and zero-JS visual life

**Files:**
- Modify: `components/resume/Inventory.tsx`, `components/ui/ItemSlot.tsx`, `components/resume/ContactBlock.tsx`, `app/resume/page.tsx`, `app/globals.css`
- Create: `components/resume/GrassDivider.tsx`
- Test: `tests/unit/resume/sections.test.tsx`, `tests/unit/ui/primitives.test.tsx`

**Interfaces:**
- Consumes: `catNap` (Task 3).
- Produces: `GrassDivider()`, which renders `<div class="grass-divider" aria-hidden="true" />`. It is CSS only: a 12px pixel-grass strip made from a repeating gradient in moss, with a 4px darker step.

What changes:
- **Inventory:**
  - Heading: `Skills <span class="qh-kicker">Inventory</span>`.
  - The legend paragraph moves above the grid.
  - One `<h3 className="inv-group">` and one `<ul>` per non-empty group, in order: Frontend, Mobile, Backend, Data, Tools, AI.
- **ItemSlot:** when `core` is set, add `<span className="sr-only">, core skill</span>`.
- **Contact block:** a napping cat sits on its top edge. It is `<div class="contact-cat" aria-hidden="true"><IsoArt voxels={catNap(cats[0]?.coat)} /></div>`, so `ContactBlock` takes `cats`. Render nothing when there are no cats.
  - CSS: `cat-tail` polygons flick every 6 s (transform only), and `breathe` runs on the wrapper.
- **Dividers:** a `GrassDivider` between each top-level section in `app/resume/page.tsx`.
- **Projects heading:** `Projects <span class="qh-kicker">Builds</span>`, in `components/resume/Builds.tsx`.
- **Projects grid:** 2 columns between 600 and 860px.
- **No stars or clouds on `/resume`.**

- [ ] **Step 1: Write the failing tests.**
  - The Inventory renders group headings "Frontend", "Mobile", "Backend", "Data" and "Tools". With the shipped content it renders no "AI" heading, because the group is empty.
  - Each core slot has the accessible text ", core skill".
  - `ContactBlock` with 1 cat renders `.contact-cat`, and with 0 cats it does not.
  - `GrassDivider` is `aria-hidden`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/resume tests/unit/ui`. Expect the new tests to fail.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** `npx vitest run`, then `npx kill-port 3000`, then `npx playwright test tests/e2e/resume.spec.ts tests/e2e/a11y.spec.ts`. Expect everything to pass.
- [ ] **Step 5: Commit** with `feat(resume): grouped skills, core marker for screen readers, grass dividers and a napping cat`.

### Task 9: End-to-end, performance and docs

**Files:**
- Modify: `tests/e2e/landing.spec.ts`, `tests/e2e/resume.spec.ts`, `README.md`, `docs/superpowers/specs/2026-11-22-cat-city-portfolio-design.md` (art direction: palette line and landing description)

- [ ] **Step 1: Update and add the e2e tests.**
  - Rewrite `block art is labelled` to look for the img named `/cat yard/`.
  - `block animations run by default`: `.yard-lane` has a computed `animation-name` that includes `walk`.
  - `with reduced motion`:
    - every `.frame-b` has computed opacity 0
    - `.frame-a` is visible
    - `.nametag` is visible
    - `h1`, `.landing-role` and `.landing-pitch` are visible
  - `no horizontal scroll at 360px` on `/` and `/resume`: keep both tests unchanged. The long-name case is covered by the Task 4 unit test together with the name-tag `max-width` CSS.
  - `/resume`:
    - the h1 is "Husny Musharraf"
    - the nav links scroll to `#quests`, `#inventory`, `#builds` and `#contact`
    - clicking `summary` "Show more" reveals the 4th highlight
- [ ] **Step 2: Run** `npx kill-port 3000`, then `npx playwright test`. Expect all to pass, with the same project-gated skips as before.
- [ ] **Step 3: Check performance.**
  - Run `npm run build && npm start` on port 3000. Run Lighthouse on `/` for desktop and mobile; expect desktop 100 and mobile ≥ 95 performance, with CLS 0. Record the scores in the commit message.
  - Run `node scripts/measure-play-bundle.mjs`; expect it to stay under budget. The `/play` sky and town changes are colour-only.
- [ ] **Step 4: Update the docs.**
  - **README:** the overview mentions the cat yard and Teal dusk.
  - **README's before-launch list:**
    - remove the résumé-PDF item
    - add employment status and end date
    - add real metrics for the bullets
    - add the slogan
    - add one consistent job title
    - add confirming the shortened intro
  - **The 2026-11-22 spec:** its palette line points to the 2026-12-02 spec.
- [ ] **Step 5: Commit** with `test(e2e): cat yard, reduced motion and résumé nav; docs: teal dusk and cat yard`.
