# Block Town — Phase 1 (Landing + Résumé view) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a fast, server-rendered landing page and Résumé view for Husny in the Block Town style. Build them on a typed content model and shared voxel models that the Phase 2/3 3D town will reuse.

**Architecture:**
- **Pages:** Next.js App Router; every page is a server component.
- **Content:** a typed `content/` folder is the single source of truth. A validator blocks production builds that still contain `TODO`.
- **Block art:** voxel models (the cat, the HUSNY letters, small builds) are plain data in `lib/voxel/models`. A pure isometric renderer turns them into SVG strings on the server, so the 2D pages get the block look with zero WebGL and zero client JS.
- **No three.js** in this phase. The Play button sits behind a feature flag that stays `false` until Phase 2.

**Tech Stack:** Next.js 16.2.7 (installed), React 19.2, TypeScript (strict), Tailwind CSS v4, `next/font/google` (Jersey 10, Pixelify Sans), `next/og`, Vitest + React Testing Library (jsdom), Playwright, `@axe-core/playwright`, Umami.

**Spec:** `docs/superpowers/specs/2026-11-22-cat-city-portfolio-design.md` (read §1–3, §5, §7, §8, §9, §10, §11). **Visual reference:** `docs/superpowers/mockups/block-town.html`, screens 1 and 5. Its inline `<script>` contains a working prototype of the iso renderer, cat model and letter font. Port it, don't reinvent it.

**Phases 2 and 3** (the 3D town) get their own plans after this ships.

## Global Constraints

- **AGENTS.md rule:** this Next.js has breaking changes vs. training data. Before writing code that touches a Next API, read the matching guide in `node_modules/next/dist/docs/01-app/`:
  - `01-getting-started/13-fonts.md`
  - `01-getting-started/14-metadata-and-og-images.md`
  - `03-api-reference/03-file-conventions/01-metadata/*`
  - `02-guides/testing/vitest.md`
  - `02-guides/testing/playwright.md`

  Turbopack is the default for dev and build. There is no `next lint`; use `eslint`.
- Keep the existing install (Next 16.2.7, React 19.2.4, Tailwind 4). Delete all create-next-app boilerplate.
- **Color tokens (exact):**
  - ink `#1B1424`, plum `#2E2340`, plum-hi `#4A3A63`, plum-lo `#170F22`
  - cream `#F3E9D2`, dim `#B9AFC9`
  - lantern `#FFD34E`, lantern-lo `#C98A1E`, stone `#6F6A7E`
  - brick `#B5523B`, moss `#6E9A3E`
  - sky-top `#5B4C9E`, sky-bottom `#F2A98A`
  - silver `#B8BEC2`

  Page background is ink; the site is dark-only.
- **Fonts:** display = **Jersey 10** (400); body/UI = **Pixelify Sans** (400/500/700). Nothing below 14px. Sentence case everywhere: no all-caps labels, no `→` appended to buttons, no middle-dot meta strings.
- **Bevel spec (all panels/buttons):**
  - 4px UI pixel; inset highlight top-left (`plum-hi`, or `#FFF0A8` on lantern); inset shadow bottom-right (`plum-lo`, or `lantern-lo` on lantern); 4px `ink` outline.
  - Notched corners via `clip-path` cutting 4px at each corner.
  - Pressed state: `translateY(2px)`.
  - Focus: `outline: 4px solid lantern; outline-offset: 4px`.
- **Privacy:** never render phone number or street address; location is "Johor Bahru, Malaysia". Email is rendered HTML-entity-encoded (no raw address in HTML source).
- **Placeholder content never ships:** any `TODO` string in `content/` fails the production build (`VERCEL_ENV=production` or `RELEASE=1`).
- **Motion:** all animation is off under `prefers-reduced-motion: reduce`.
- **Layout:** no horizontal scroll at 360px; 16px minimum side gutter on mobile.
- **Budgets:** landing and `/resume` ship no client components except the analytics script. Lighthouse Performance ≥ 90 and Accessibility ≥ 95 on both.
- **Originality:** our own palette, blocks and type. No Minecraft or Stray logos, fonts, creatures, textures or exact UI layouts.
- **Copy:** use spec §10.1 content verbatim where given. Proposed copy (the headline, pitch) is marked in content for Husny to confirm.

## Review Focus

1. **Narrow phones (360px):** the big name, the block-name SVG and the button rows wrap or scale, never sideways-scroll. Pinned in Task 8 (`no horizontal scroll at 360px`).
2. **Missing optional content** (no GitHub, résumé PDF, media or AI yet): matching buttons and sections disappear; no dead links or empty headings. Pinned in Task 4 (`ContactLinks hides absent links`) and Task 6 (`hides AI and media sections when empty`).
3. **Email without JavaScript and against scrapers:** the mailto works with JS off, and the raw address is not in the HTML source. Pinned in Task 4 (`EmailLink`) and Task 8 (`mailto works with JS disabled`).
4. **Block art for screen readers:** each iso SVG has `role="img"` and a meaningful `aria-label`, or is `aria-hidden` when decorative. Pinned in Task 3 (`renderIsoSvg sets role and label`).
5. **Keyboard users on a pixel-font site:** every button and link is reachable by Tab with the lantern focus ring; a skip link jumps to `#main`. Pinned in Task 8 (`keyboard focus is visible`).

---

## File Structure

```
app/
  layout.tsx            fonts, metadata base, Umami script, skip link
  globals.css           Tailwind import, @theme tokens, .bevel / .btn utilities, reduced motion
  page.tsx              landing (/)
  resume/page.tsx       Résumé view (/resume)
  opengraph-image.tsx   generated OG image
  icon.svg              folded-ear cat head favicon
  robots.ts, sitemap.ts
content/
  types.ts  index.ts  validate.ts
  profile.ts experience.ts projects.ts skills.ts education.ts achievements.ts
  contact.ts ai.ts media.ts cats.ts features.ts
lib/
  email.ts  site.ts
  voxel/
    types.ts            Voxel type
    iso-svg.ts          renderIsoSvg()
    models/cat.ts       catModel()
    models/letters.ts   wordModel()
    models/scenes.ts    heroScene(), catPortrait(), buildThumb(slug)
components/
  ui/       Bevel.tsx Button.tsx Keycap.tsx ItemSlot.tsx SkyBackdrop.tsx IsoArt.tsx
  landing/  SiteNav.tsx Hero.tsx
  resume/   ResumeHero.tsx QuestLog.tsx Inventory.tsx Builds.tsx AiSection.tsx
            Achievements.tsx Media.tsx Cats.tsx ContactBlock.tsx Footer.tsx
  contact/  EmailLink.tsx ContactLinks.tsx
public/media/cats/      cat-sitting.webp, cat-lounging.webp
tests/unit/…  tests/e2e/…
vitest.config.mts  vitest.setup.ts  playwright.config.ts
```

---

### Task 1: Clean slate, Block Town theme, fonts, test tooling

**Files:**
- Delete: `public/{file,globe,next,vercel,window}.svg`
- Modify: `app/layout.tsx`, `app/globals.css`, `app/page.tsx` (temporary stub), `package.json`, `.gitignore`
- Create: `vitest.config.mts`, `vitest.setup.ts`, `playwright.config.ts`, `tests/unit/smoke.test.tsx`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces:
  - **Colour utilities:** `bg-ink bg-plum text-cream text-dim text-lantern bg-lantern bg-stone text-moss`, etc. (every Global Constraints colour as `--color-<name>`).
  - **Font utilities:** `font-display` (Jersey 10) and `font-body` (Pixelify Sans).
  - **CSS classes:** `.bevel` (panel), `.btn`, `.btn-stone`.
  - **npm scripts:** `test`, `test:e2e`, `typecheck`, `lint`.

- [ ] **Step 1: Install tooling.** Run `npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom vite-tsconfig-paths @playwright/test @axe-core/playwright`, then `npx playwright install chromium`.
  - **Vitest:** configure per `02-guides/testing/vitest.md` with `environment: 'jsdom'`, setup importing `@testing-library/jest-dom/vitest`, and `include: ['tests/unit/**/*.test.{ts,tsx}']`.
  - **Playwright:** `testDir: 'tests/e2e'`, `webServer: { command: 'npm run build && npm run start', port: 3000, reuseExistingServer: true }`, projects `chromium` and `mobile` (`devices['Pixel 7']`).
  - **Gitignore:** add `test-results/` and `playwright-report/`.
- [ ] **Step 2: Write failing tests.**
  - `tests/unit/smoke.test.tsx` renders `<p className="font-display">x</p>` and finds it.
  - `tests/e2e/smoke.spec.ts` → `test('root layout is ink and English')`: on `/`, expect `html[lang="en"]` and the computed `body` `background-color` to be `rgb(27, 20, 36)`.
- [ ] **Step 3: Run.** `npm test` should PASS. `npm run test:e2e -- --project=chromium` should FAIL.
- [ ] **Step 4: Implement.**
  - **`globals.css`:**
    - Put the tokens in `@theme`, with `--font-display` / `--font-body` pointing at the next/font variables.
    - Set the body background to ink, colour cream, font body, and `font-size: 17px` / `line-height: 1.5`.
    - Write `.bevel` and `.btn` / `.btn-stone` exactly to the Bevel spec. Port them from the mockup's `.bevel` / `.btn` CSS.
    - Add the `:focus-visible` rule and a `@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation: none !important; transition: none !important } }`.
  - **`layout.tsx`:** load Jersey 10 (weight 400) and Pixelify Sans (400/500/700) with `variable`. Set `<html lang="en">`, the title "Husny Musharraf, software engineer", and a skip link to `#main` (visible on focus).
  - **`page.tsx`:** stub it with `<main id="main">Husny</main>`.
- [ ] **Step 5: Run** `npm test && npm run test:e2e -- --project=chromium && npm run typecheck && npm run lint`. Expected: all PASS.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "chore: reset boilerplate, block town theme, fonts, test tooling"`

---

### Task 2: Typed content model and release validator

**Files:**
- Create: `content/types.ts`, `content/{profile,experience,projects,skills,education,achievements,contact,ai,media,cats,features}.ts`, `content/index.ts`, `content/validate.ts`
- Copy the user's cat photos:
  - `C:\Users\User\AppData\Local\Temp\claude\6c4b1685583b6cc5\4d48a495-e8c4-49d8-ab09-e3562636a572\images\1.webp` → `public/media/cats/cat-sitting.webp`
  - `…\images\2.webp` → `public/media/cats/cat-lounging.webp`

  If those temp files are gone, ask Husny to re-send the two cat photos.
- Modify: `package.json`, adding `"prebuild": "vitest run tests/unit/content/release.test.ts"`
- Test: `tests/unit/content/validate.test.ts`, `tests/unit/content/release.test.ts`

**Interfaces:**
- Produces, in `content/types.ts`:
```ts
export type SkillGroup = 'frontend' | 'mobile' | 'backend' | 'data' | 'tools' | 'ai';
export type Skill = { name: string; group: SkillGroup; color: string /* icon hex */; core?: boolean; years?: number; blurb?: string };
export type Role = { company: string; title: string; start: string /* 'YYYY-MM' */; end?: string; highlights: string[] };
export type ProjectLinks = { live?: string; repo?: string };
export type Project = { slug: 'home-server' | 'vue-workshop' | 'this-site' | (string & {}); title: string; year: number; summary: string; stack: string[]; highlights: string[]; links?: ProjectLinks };
export type AIProject = Project & { status: 'live' | 'wip' };
export type Education = { school: string; degree: string; start: string; end: string; grade: string };
export type Achievement = { title: string; detail: string; glyph: string /* 1 char */; tone: 'lantern' | 'moss' };
export type Media = { kind: 'photo' | 'video'; src: string; caption?: string; width: number; height: number };
export type CatPhoto = { src: string; alt: string; width: number; height: number };
export type Profile = { name: string; shortName: string; role: string; headline: string; pitch: string; intro: string; location: string; languages: string[] };
export type Contact = { email: string; linkedin: string; github?: string; resumeUrl?: string };
export type Features = { play: boolean };
export type Content = { profile: Profile; roles: Role[]; projects: Project[]; ai: AIProject[]; skills: Skill[]; education: Education[]; achievements: Achievement[]; media: Media[]; cats: CatPhoto[]; contact: Contact; features: Features };
```
- `content/index.ts` exports `content: Content`. `content/validate.ts` exports `validateContent(c: Content): string[]`.

- [ ] **Step 1: Write failing tests** (`validate.test.ts`, using a small valid `fixture: Content` defined in the test):
  - `returns no errors for a valid fixture` → `[]`
  - `flags any string containing TODO anywhere (deep)` → `'TODO x'` in `profile.pitch` gives an error mentioning `profile.pitch`
  - `requires the core four skills` → removing NestJS gives an error containing `NestJS`. The core four are exactly React, React Native, Laravel, NestJS, each `core: true`.
  - `rejects phone-number-like strings` → `+60 12-345 6789` anywhere → error (regex `/\+?\d[\d\s-]{8,}/`)
  - `requires roles sorted newest first`
  - `requires skill colors to be 6-digit hex`
- [ ] **Step 2: Run** `npx vitest run tests/unit/content/validate.test.ts`, expected FAIL.
- [ ] **Step 3: Implement `validateContent`.** Walk the object recursively, collecting dotted paths of string leaves, then apply the rules above.
- [ ] **Step 4: Fill the content** from spec §10.1:
  - **profile:**
    - name `Husny Musharraf`, shortName `Husny`, role `Software engineer, AI engineer`
    - headline `I build payment systems that don't drop a cent.` (proposed)
    - pitch `Software engineer with 3 years building crypto payment systems in React, React Native, Laravel and NestJS. Now moving into AI engineering.` (proposed)
    - intro: the résumé summary in first person, ending with photography/video and the cat
    - location `Johor Bahru, Malaysia`, languages `['English', 'Malay']`
  - **roles:** the two Clarity Techworks roles (`2025-01`–`2026-05`, `2023-09`–`2024-12`) with the spec's highlights.
  - **projects:**
    - `home-server` (2025)
    - `vue-workshop` (2024), with `links.live: 'TODO vue app url'`
    - `this-site` (2026), with `links.repo: 'TODO repo url'`
  - **skills:** all §10.1 skills with the mockup's icon colours. The core four have `years: 3`. Other years come from the mockup but are marked `// TODO confirm years` as a code comment, not as a string, so the build isn't blocked.
  - **education:** two entries, with `grade` `CGPA 3.97` and `CGPA 4.0`.
  - **achievements:**
    - `{ title: 'Top of the class', detail: 'CS degree, UTM, CGPA 3.97', glyph: 'A', tone: 'lantern' }`
    - `{ title: 'Perfect score', detail: 'Foundation, Universiti Malaya, CGPA 4.0', glyph: '4', tone: 'lantern' }`
    - `{ title: 'Party leader', detail: 'Led a team of 3 developers', glyph: '3', tone: 'moss' }`
  - **contact:** `email: 'husny.sk@gmail.com'`, `linkedin: 'https://www.linkedin.com/in/husny-musharraf/'`, `github: 'TODO github url'`, `resumeUrl: 'TODO web-safe resume pdf'`.
  - **ai:** `[]`. **media:** `[]`.
  - **cats:** two photos, alt `Husny's silver tabby Scottish Fold sitting on the kitchen counter` (500×763) and `Husny's silver tabby lounging belly-up on the bed` (1038×402).
  - **features:** `{ play: false }`.
- [ ] **Step 5: Write `release.test.ts`.**
  - `test.runIf(process.env.VERCEL_ENV === 'production' || process.env.RELEASE === '1')('content has no release errors', …)` expects `validateContent(content)` to equal `[]`.
  - An always-on test asserts the non-TODO errors are `[]`.
- [ ] **Step 6: Run.** `npm test` should PASS. `RELEASE=1 npx vitest run tests/unit/content/release.test.ts` should FAIL, listing the TODO paths (the guard working).
- [ ] **Step 7: Commit.** `git add content public/media tests package.json && git commit -m "feat: typed content model, resume content, release validator"`

---

### Task 3: Voxel models and server-side isometric SVG renderer

**Files:**
- Create: `lib/voxel/types.ts`, `lib/voxel/iso-svg.ts`, `lib/voxel/models/{cat,letters,scenes}.ts`, `components/ui/IsoArt.tsx`
- Test: `tests/unit/voxel/iso-svg.test.ts`, `tests/unit/voxel/models.test.ts`

**Interfaces:**
- Produces:
```ts
// lib/voxel/types.ts
export type Voxel = { x: number; y: number; z: number; c: string; s?: number /* size, default 1 */; glow?: boolean; front?: boolean /* glyph face brightest */; flat?: boolean /* no colour noise */ };
// lib/voxel/iso-svg.ts
export type IsoOptions = { unit?: number /* default 14 */; pad?: number /* default 10 */; noise?: number /* default 0.08 */; seed?: number /* default 7 */; label?: string /* omitted → aria-hidden */ };
export function renderIsoSvg(voxels: Voxel[], opts?: IsoOptions): string;
// lib/voxel/models/cat.ts
export function catModel(origin: { x: number; y: number; z: number }, scale?: 1 | 0.5): Voxel[];
// lib/voxel/models/letters.ts
export function wordModel(text: 'HUSNY' | (string & {}), origin: { x: number; y: number; z: number }, colors: string[]): Voxel[]; // throws on unsupported glyph
// lib/voxel/models/scenes.ts
export function heroScene(): Voxel[];      // stone slab, HUSNY letters, cat at the end, two lantern posts
export function catPortrait(): Voxel[];    // checker slab + cat
export function buildThumb(slug: string): Voxel[]; // home-server | vue-workshop | this-site, generic crate otherwise
// components/ui/IsoArt.tsx
export function IsoArt(props: { voxels: Voxel[]; label?: string; className?: string; unit?: number }): JSX.Element; // server component, injects the SVG string
```

- [ ] **Step 1: Write failing tests.**
  - `renderIsoSvg culls hidden faces` → two adjacent unit voxels along x emit exactly **5** `<polygon` elements: 2 tops, 2 `+y` faces, 1 `+x` face.
  - `renderIsoSvg is deterministic` → the same input and seed give an identical string.
  - `renderIsoSvg sets role and label` → with `label: 'Cat'`, the output contains `role="img"` and `aria-label="Cat"`. Without a label, it contains `aria-hidden="true"`.
  - `renderIsoSvg shades faces` → for one flat voxel of `#808080`, the top fill is brighter than the `+y` fill, which is brighter than the `+x` fill. With `front: true`, the `+y` face is the brightest.
  - `renderIsoSvg supports half-size voxels` → one voxel with `s: 0.5` gives a viewBox half the width of a unit voxel's (padding excluded).
  - `wordModel('HUSNY')` → every voxel has `front: true`; `wordModel('Q', …)` throws `Unsupported glyph: Q`.
  - `catModel` contains exactly two voxels coloured `#E8A53A` (eyes), at least one `#15121C` (collar), one `#E7ECEF` (bell), and the ear voxels sit lower than the head's top + 1 (folded).
- [ ] **Step 2: Run** `npx vitest run tests/unit/voxel`, expected FAIL.
- [ ] **Step 3: Implement** by porting the mockup's `renderVox`, `cat`, `FONT`/`word` and the hero/qcat/b1–b3 scene code into the typed modules above.
  - **Projection:** `sx = (x - y) * unit`, `sy = (x + y) * unit / 2 - z * unit`.
  - **Draw order:** sort by `x + y + z`, then `z`.
  - **Culling and shading:** a face is skipped when the neighbouring voxel at `±s` exists. Shade factors are `[1.12, .86, .66]`, or `[.62, 1.18, .42]` for `front`.
  - **Glow:** glow voxels use an SVG blur filter. Give the filter an id unique per call (derive it from a hash of the input) so several SVGs on one page don't clash.
  - **Output:** the SVG has `shape-rendering="crispEdges"` and a `viewBox` fitted to the bounds.
  - **Colours:** use exactly the hex values in spec §7.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat: voxel models and server-side isometric svg renderer"` (git add the new files)

---

### Task 4: UI primitives, email encoding, contact links

**Files:**
- Create: `components/ui/{Bevel,Button,Keycap,ItemSlot,SkyBackdrop}.tsx`, `lib/email.ts`, `components/contact/{EmailLink,ContactLinks}.tsx`
- Test: `tests/unit/ui/primitives.test.tsx`, `tests/unit/lib/email.test.ts`, `tests/unit/contact/ContactLinks.test.tsx`

**Interfaces:**
- Produces:
  - `Bevel({ as?: 'div' | 'section' | 'article', className?, children })` → element with `.bevel`.
  - `Button({ href, variant: 'lantern' | 'stone', children, ...anchorProps })` → `<a>` with `.btn` / `.btn-stone`.
  - `Keycap({ children })` → `<kbd>`.
  - `ItemSlot({ color, label, count?, core? })` → recessed slot with a block icon, label, and corner count. `core` adds the gold frame. Exposes `data-core`.
  - `SkyBackdrop({ children, className? })` → dusk gradient (sky-top → `#9A72B5` → sky-bottom → `#F7C99A`) with 3 pixel stars and 2 pixel clouds. Decorative layers are `aria-hidden`.
  - `encodeEmail(email: string): string` → every character as a decimal HTML entity.
  - `EmailLink({ email, children?, className?, variant? })` → server component. It injects an `<a href="mailto:…">` whose href and default text are entity-encoded.
  - `ContactLinks({ contact, variant: 'buttons' | 'list' })` → renders Email, LinkedIn, GitHub and Résumé, skipping absent or `TODO` values.
    - `data-umami-event` values: `contact-email`, `contact-linkedin`, `contact-github`, `resume-download`.
    - Labels: `Email me`, `LinkedIn`, `GitHub`, `Résumé PDF`.

- [ ] **Step 1: Write failing tests.**
  - `encodeEmail('a@b.c')` equals `'&#97;&#64;&#98;&#46;&#99;'`.
  - **`EmailLink`:** the container's `innerHTML` does not include `husny.sk@gmail.com`, while the anchor's `href` property equals `mailto:husny.sk@gmail.com`.
  - **`ContactLinks hides absent links`:** with `github: undefined` and `resumeUrl: 'TODO x'`, only `Email me` and `LinkedIn` render.
  - **`ContactLinks` link attributes:** LinkedIn has `target="_blank"` and `rel="noopener noreferrer"`; the résumé link has `download`.
  - **`ItemSlot`:** renders the label and count, and `core` sets `data-core="true"`.
  - **`Button`:** `variant="stone"` has class `btn-stone`.
  - **`Keycap`:** renders a `kbd`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/ui tests/unit/lib tests/unit/contact`, expected FAIL.
- [ ] **Step 3: Implement** to the interfaces. Port the visuals from the mockup's `.btn`, `.key`, `.item`/`.slot` and `.sky` CSS.
- [ ] **Step 4: Run** the same command, expected PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat: bevel ui primitives, encoded email, contact links"`

---

### Task 5: Landing page

**Files:**
- Create: `components/landing/{SiteNav,Hero}.tsx`
- Modify: `app/page.tsx`
- Test: `tests/unit/landing/Hero.test.tsx`

**Interfaces:**
- Consumes: `content`, `heroScene`, `IsoArt`, `SkyBackdrop`, `Button`, `ContactLinks`.
- Produces:
  - `SiteNav({ content })`: links `Projects` → `/resume#builds`, `Experience` → `/resume#quests`, `Photos` → `/resume#photos` (only when media is non-empty), and `Contact` → `/resume#contact`.
  - `Hero({ content })`.

- [ ] **Step 1: Write failing tests** (render `<Hero content={fixture} />`):
  - **Name:** an h1 with the text `Husny Musharraf`, preceded by `Hi, I'm`.
  - **Pitch:** the pitch text is present.
  - **Block art:** an element with `role="img"` and an accessible name matching `/HUSNY built from blocks/`.
  - **Résumé link:** a link named `Read the résumé` with href `/resume`.
  - **Contact:** an email contact link is present.
  - **`no Play button when features.play is false`:** no link or button named `/play as my cat/i`. With `play: true`, it exists with href `/play`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/landing`, expected FAIL.
- [ ] **Step 3: Implement** to match mockup screen 1.
  - **Desktop layout:** two columns on the `SkyBackdrop`. On the left, the copy:
    - `Hi, I'm` in Jersey 10 (ink)
    - the name at `clamp(64px, 9vw, 112px)` in cream with a 6px ink drop-shadow
    - the pitch in ink at 19px/500
    - the buttons: `Read the résumé` (lantern, `data-umami-event="resume-view-open"`) and the `ContactLinks` buttons variant
    
    On the right, `IsoArt` of `heroScene()` with the label `The name HUSNY built from blocks, with Husny's silver tabby cat sitting at the end`.
  - **Below 860px:** one column, with the art under the copy.
  - **`page.tsx`:** renders `<SkyBackdrop><SiteNav/><main id="main"><Hero/></main></SkyBackdrop>` at `min-height: 100svh`.
- [ ] **Step 4: Run** the same command, expected PASS. Then run `npm run dev` and compare against mockup screen 1 at 1280px and 375px.
- [ ] **Step 5: Commit.** `git commit -m "feat: landing with block-built name and the cat"`

---

### Task 6: Résumé view

**Files:**
- Create: `components/resume/{ResumeHero,QuestLog,Inventory,Builds,AiSection,Achievements,Media,Cats,ContactBlock,Footer}.tsx`, `app/resume/page.tsx`
- Test: `tests/unit/resume/sections.test.tsx`

**Interfaces:**
- Consumes: `content`, the Task 3 models, and the Task 4 primitives.
- Produces: one component per section, each taking only its content slice.
  - **Section ids are fixed** (Phase 2 deep-links to them): `intro`, `quests`, `inventory`, `builds`, `ai`, `achievements`, `photos`, `cats`, `contact`.
  - **Headings (exact):** `Quest log`, `Inventory`, `Things I've built`, `AI experiments`, `Achievements`, `Photos and video`, `My cat`, `Hiring? Say hi.`

- [ ] **Step 1: Write failing tests** (on the fixture):
  - **`QuestLog`:** both roles render with the year range `2025 to 2026` and the detail `Jan 2025 to May 2026`. A role with no end shows `Present`.
  - **`Inventory`:** one `ItemSlot` per skill; the core four have `data-core="true"`; the key text `Gold frame: the four I reach for first. Number: years of use.` is present.
  - **`Builds`:** one article per project, each with an `aria-hidden` iso thumbnail and stack tags. Links containing `TODO` are not rendered.
  - **`hides AI and media sections when empty`:** `AiSection({ ai: [] })` and `Media({ media: [] })` both return `null`.
  - **`Achievements`:** shows `Top of the class` and `CS degree, UTM, CGPA 3.97`.
  - **`Cats`:** two images with the content alt text.
  - **`Footer`:** contains `Built with Next.js and React Three Fiber` and a credits line.
  - **Privacy:** rendering the whole `ResumePage` contains no `+60`, `1234567` or `Sample Street`.
- [ ] **Step 2: Run** `npx vitest run tests/unit/resume`, expected FAIL.
- [ ] **Step 3: Implement** to match mockup screen 5.
  - **Page frame:** background `#241B33`, inner `max-w-[1180px]`, sections separated by 40px.
  - **Section headings:** Jersey 10, 40px, lantern.
  - **`ResumeHero`:**
    - The `headline` as h1.
    - The `intro`.
    - Buttons: `Email me` (lantern), `LinkedIn`, and `Play as my cat` (only when `features.play`).
    - `IsoArt` of `catPortrait()` labelled `Husny's cat in blocks`, inside a `Bevel` with a sky gradient.
  - **`QuestLog`:** cards with a 150px left column for dates.
  - **`Inventory`:** `grid-template-columns: repeat(auto-fill, minmax(84px, 1fr))`.
  - **Images:** use `next/image` with explicit width and height.
  - **`app/resume/page.tsx`:** exports `metadata` with title `Résumé` and renders the sections in spec §8 order inside `<main id="main">`.
- [ ] **Step 4: Run** the same command, expected PASS. Then compare visually against mockup screen 5 at 1280px and 375px.
- [ ] **Step 5: Commit.** `git commit -m "feat: resume view with quest log, inventory, builds, achievements"`

---

### Task 7: SEO metadata, OG image, icon, robots, sitemap, analytics

**Files:**
- Create: `lib/site.ts`, `app/opengraph-image.tsx`, `app/icon.svg`, `app/robots.ts`, `app/sitemap.ts`
- Modify: `app/layout.tsx`
- Test: `tests/unit/seo/sitemap.test.ts`

**Interfaces:**
- Produces: `SITE_URL` (from `NEXT_PUBLIC_SITE_URL`, default `http://localhost:3000`). Umami loads only when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set. Event names follow spec §9.4.

- [ ] **Step 1: Write failing test.** `sitemap()` returns `${SITE_URL}/` and `${SITE_URL}/resume`; `robots()` allows `/` and points at the sitemap.
- [ ] **Step 2: Run** `npx vitest run tests/unit/seo`, expected FAIL.
- [ ] **Step 3: Implement** following the metadata docs.
  - **Root metadata:** `metadataBase`, the title template `%s, Husny Musharraf`, a description from the pitch, and `openGraph`/`twitter`.
  - **`opengraph-image.tsx`:** `ImageResponse` at 1200×630 with the sky gradient, `Husny Musharraf` in Jersey 10 (cream, ink drop-shadow), the role line in ink, and the hero block art as an `<img>` data-URI of `renderIsoSvg(heroScene())`.
    - Load Jersey 10 as a TTF: commit the OFL file to `assets/fonts/Jersey10-Regular.ttf` with its OFL licence alongside.
    - If `ImageResponse` can't render the SVG data-URI, fall back to drawing the name only and note it in the commit message.
  - **`icon.svg`:** a folded-ear cat head in silver blocks with amber eyes, on ink.
  - **Umami:** when the env var is set, the layout renders `<Script src="https://cloud.umami.is/script.js" data-website-id={id} strategy="afterInteractive" />`.
- [ ] **Step 4: Run** `npx vitest run tests/unit/seo`, expected PASS. Then run `npm run build`: it should succeed and list `/opengraph-image`. The prebuild release test is skipped because `RELEASE` is unset.
- [ ] **Step 5: Commit.** `git commit -m "feat: seo metadata, og image, icon, robots, sitemap, umami"`

---

### Task 8: End-to-end, accessibility and performance pass

**Files:**
- Create: `tests/e2e/landing.spec.ts`, `tests/e2e/resume.spec.ts`, `tests/e2e/a11y.spec.ts`
- Modify: any component that fails a check

- [ ] **Step 1: Write the specs** (run on both projects unless noted):
  - **`landing shows name, pitch and contact above the fold`:** at 1280×720, the h1 and the email link are fully inside the viewport.
  - **`no horizontal scroll at 360px`:** on `/` and `/resume` at 360×740, `document.documentElement.scrollWidth <= 360`.
  - **`mailto works with JS disabled`:** with `javaScriptEnabled: false`, `/resume#contact` has `a[href="mailto:husny.sk@gmail.com"]`. The raw response text of `/` and `/resume` does not contain `husny.sk@gmail.com`.
  - **`keyboard focus is visible`:** the first Tab focuses the visible skip link, and Enter moves focus into `#main`. Tabbing to `Read the résumé` gives a computed `outline-style` other than `none` and an outline colour of `rgb(255, 211, 78)`.
  - **`resume renders every non-empty section`:** `#intro, #quests, #inventory, #builds, #achievements, #cats, #contact` are visible; `#ai` and `#photos` are absent.
  - **`block art is labelled`:** `/` has one `[role="img"]` whose name matches `/HUSNY built from blocks/`.
  - **`a11y.spec.ts`:** `new AxeBuilder({ page }).analyze()` on `/` and `/resume` returns `violations` equal to `[]`.
- [ ] **Step 2: Run** `npm run test:e2e`, then fix the components (not the tests) until everything passes.
- [ ] **Step 3: Performance check.** Run `npm run build && npm run start`, then `npx lighthouse http://localhost:3000/ --preset=desktop --only-categories=performance,accessibility --quiet`. Repeat for `/resume`, and again with mobile emulation. Expected: Performance ≥ 90 and Accessibility ≥ 95 on all four runs. If performance falls short, check:
  - only the listed font weights load
  - the SVG sizes (cap the hero at ~1,500 polygons)
  - no client components shipped
- [ ] **Step 4: Full gate.** `npm run typecheck && npm run lint && npm test && npm run test:e2e`, expected all PASS.
- [ ] **Step 5: Commit.** `git commit -m "test: e2e, a11y and responsive checks for phase 1"`

---

### Task 9: Release readiness (includes Husny's actions)

**Files:**
- Create: `README.md` (replace the boilerplate), covering:
  - the project
  - scripts
  - how to edit `content/*.ts`
  - env vars (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`)
  - the TODO release guard
  - asset licensing (OFL fonts, CC0 only)
  - "Before launch" checklist
- Create: `.env.example`

- [ ] **Step 1: Write the README and `.env.example`.**
- [ ] **Step 2: Fill the "Before launch" checklist.** Run `RELEASE=1 npx vitest run tests/unit/content/release.test.ts` and copy the reported paths into it. Also add:
  - confirm the skill years (the `TODO confirm years` comments)
  - confirm the headline and pitch
- [ ] **Step 3: Commit.** `git commit -m "docs: readme, env example, launch checklist"`
- [ ] **Step 4: Hand off to Husny** (not automatable). Husny needs to:
  - create the GitHub repo and push
  - import it into Vercel and set the env vars
  - create an Umami Cloud site
  - supply the TODO values and the web-safe résumé PDF

  A production deploy only succeeds once the release guard passes.
