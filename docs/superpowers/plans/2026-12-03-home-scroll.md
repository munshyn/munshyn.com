# Home Page, One Scroll Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fold the résumé into `/` as one scrolling page below the unchanged cat-yard hero, retire `/resume`, and reposition the owner as a Software Developer open to software and AI developer roles.

**Architecture:** `/` stays a React Server Component. New sections live in `components/home/`, each reading typed data from `content/`. Two tiny client islands (`SectionSpy`, `CopyEmail`) add the active-section underline and a copy button; everything works without JavaScript. `/resume` becomes a `next.config.ts` permanent redirect, and the résumé components that nothing reuses are deleted.

**Tech Stack:** Next.js 16.2.7 (App Router, Turbopack), React 19, TypeScript, Tailwind 4 + `app/globals.css`, Vitest + Testing Library, Playwright + axe.

**Spec:** `docs/superpowers/specs/2026-12-03-home-scroll-design.md` (mockup: `docs/superpowers/mockups/home-scroll.html`)

## Before Task 1

The branch must start from a master that already has the uncommitted "Play: coming soon" work (`components/ui/PlaySoon.tsx`, `lib/play.ts`, `content/features.ts`, the Hero/ResumeHero/sitemap/play-page edits and their tests, the README line). **The owner must approve that commit first.** Do not commit the owner's own uncommitted files: `content/cats.ts`, `package.json`, `package-lock.json`, `scripts/github-profile/`. Then create the worktree with superpowers:using-git-worktrees.

## Global Constraints

- Read `node_modules/next/dist/docs/` before using any Next API you are unsure of (AGENTS.md). Redirects: `01-app/03-api-reference/05-config/01-next-config-js/redirects.md`.
- Never render a phone number or street address. The email must never appear as plain text in the HTML or the RSC payload: render it only through `EmailLink` (entity-encoded). Client islands must not receive the email as a prop.
- Every owner-to-write string is a real `TODO …` string, so `tests/unit/content/release.test.ts` blocks a production build until it's filled in.
- Card-program copy says the owner **wrote the code**. No DevOps, deployment or infrastructure claims anywhere.
- Keyframes added in this work are prefixed `home-`. All motion stops under `prefers-reduced-motion: reduce`.
- Colours come from the Teal dusk tokens in `app/globals.css` `@theme`. `tests/unit/theme.test.ts` (no old purple hex values) must keep passing.
- Lighthouse on `/`: desktop performance 100, mobile ≥ 95, CLS 0, accessibility 100. The hero markup budget test (raw < 115,000 chars, gzip < 25,000 bytes) still covers `<Hero>` alone.
- No horizontal scroll at 360 px. Headings: h1 (name) → h2 per section → h3 per card.
- Client islands together: under 2 KB gzip of our own code.
- Code style matches the file you are in (most components: single quotes, semicolons; tests under `tests/e2e`: single quotes, no semicolons).
- Don't touch `scripts/github-profile/`, `package.json`, `package-lock.json`, or `content/cats.ts`'s name value. Tests read the cat name from content.
- Commit only on the feature branch, one commit per task.

## Review Focus

1. **Email leaking into the RSC payload.** A client island that takes `email` as a prop serialises it in plain text into the HTML. `CopyEmail` reads the address from the rendered `EmailLink` in the DOM at click time. Task 5 has a test that fails if the plain address appears in the server-rendered markup of the contact section.
2. **Anchors hidden under the sticky bar.** Clicking "Stack" must leave the h2 fully visible below the bar at 1280 and 360 widths (the bar wraps to two rows on phones). Task 7's e2e checks every bar link at both widths.
3. **Old `/resume#…` links.** A visitor arriving from the PDF on `/resume#contact` must land on `/` and, because browsers carry the fragment through a 3xx with no fragment of its own, at the contact section. Task 5 keeps `id="contact"` on the section, and Task 7's e2e checks the landing.
4. **Owner TODOs in the shipped page.** In dev the TODO strings render as written. The release guard must fail on them. Task 1 adds a test that the shipped content has TODOs in exactly the owner fields, so nobody "fixes" the guard by deleting them.
5. **JavaScript off.** Every section, the bar links and a working `mailto:` must still be there, and no dead Copy button shows. Task 7's no-JS e2e covers it.

---

### Task 1: Content model and copy

**Files:**
- Modify: `content/types.ts`, `content/profile.ts`, `content/projects.ts`, `content/skills.ts`, `content/index.ts`, `content/validate.ts`, `lib/seo.ts`, `app/layout.tsx`, `app/opengraph-image.tsx`
- Create: `content/stories.ts`, `content/now.ts`, `lib/url.ts`
- Modify (import move): `world/hud/panels/ProjectPanel.tsx`, `components/resume/ProjectCard.tsx`, `components/resume/Footer.tsx`
- Test: `tests/unit/content/validate.test.ts`, `tests/unit/content/home-content.test.ts` (new), `tests/unit/lib/url.test.ts` (new)

**Interfaces:**
- Produces (types in `content/types.ts`):
  - `Story = { title: string; problem: string; did: string; result: string; stack: string[] }`
  - `NowItem = { label: string; value: string }`; `Now = { updated: string /* YYYY-MM */; items: NowItem[] }`
  - `ProjectImage = { src: string; width: number; height: number; alt: string }`; `Project.image?: ProjectImage`; slug union gains `'overwatch-editor'`, drops `'vue-workshop'`
  - `Skill.featured?: true`
  - `Profile` gains `openTo: string`, `howIWork: string[]`, `photography?: string`
  - `Content` gains `stories: Story[]`, `now: Now`
- Produces: `isRealUrl(v?: string): v is string` in `lib/url.ts` (moved verbatim from `components/resume/format.ts`; that file re-exports nothing, update all importers).

- [ ] **Step 1: Write the failing tests**

`tests/unit/content/home-content.test.ts`:

```ts
import { describe, expect, it } from 'vitest'
import { content } from '@/content'

describe('home content', () => {
  it('positions the owner as a Software Developer open to software and AI roles', () => {
    expect(content.profile.role).toBe('Software Developer')
    expect(content.profile.headline).toBe('I turn ideas into products.')
    expect(content.profile.pitch).toBe(
      'Three years shipping web apps, mobile apps and the backends behind them, and now building with AI.',
    )
    expect(content.profile.openTo).toBe('Open to software and AI developer roles')
    expect(content.profile.pitch + content.profile.intro).not.toMatch(/crypto payment systems/i)
  })
  it('has the four stories in order, and the card program claims code only', () => {
    expect(content.stories.map((s) => s.title)).toEqual([
      'A card program, end to end',
      'Jobs that retry instead of failing',
      'Dashboards that answer in under a second',
      'Buying crypto with a card, safely',
    ])
    expect(content.stories[0].did).toBe('Wrote the code for all three apps, and led 2–3 developers through the build.')
    expect(content.stories[3].did).toMatch(/Nuvei payment API/)
    for (const s of content.stories) expect(`${s.problem} ${s.did}`).not.toMatch(/devops|deploy|infrastructure/i)
  })
  it('swaps the Vue workshop for the Overwatch auto-editor', () => {
    expect(content.projects.map((p) => p.slug)).toEqual(['this-site', 'home-server', 'overwatch-editor'])
  })
  it('features exactly the twelve home-stack skills', () => {
    expect(content.skills.filter((s) => s.featured).map((s) => s.name)).toEqual([
      'React', 'React Native', 'TypeScript', 'Node.js', 'NestJS', 'Laravel',
      'Vue.js', 'Next.js', 'PostgreSQL', 'MySQL', 'Docker', 'Linux',
    ])
  })
  it('leaves TODOs only where the owner still has to write', () => {
    const todo = (s: string) => s.includes('TODO')
    expect(content.stories.map((s) => todo(s.result))).toEqual([true, true, true, true])
    expect(content.profile.howIWork.some(todo)).toBe(true)
    expect(todo(content.profile.photography ?? '')).toBe(true)
    expect(content.now.items.filter((i) => todo(i.value)).map((i) => i.label)).toEqual(['Building', 'Learning', 'Based in'])
    expect(todo(content.projects[2].summary)).toBe(true)
  })
})
```

(The order assertion of featured skills follows their order in `skills.ts`; adjust the expected array to the file order, not the other way round.)

Add to `tests/unit/content/validate.test.ts`: a story with an empty field → error `stories[i].<field>: must not be empty`; 13 featured skills → error `skills: at most 12 featured`; `now.updated = '2026-1'` → error `now.updated: must be YYYY-MM`.

`tests/unit/lib/url.test.ts`: `isRealUrl` is true for `https://x.y`, false for `undefined`, `''` and `'TODO link'`.

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/unit/content tests/unit/lib/url.test.ts`
Expected: FAIL (`content.stories` undefined, `lib/url` missing, new validator rules absent).

- [ ] **Step 3: Implement**

- Types as in Interfaces.
- `profile.ts`: role, headline, pitch, openTo per the test. `intro`: "Software developer with three years building web apps, mobile apps and their backends in React, React Native, Laravel and NestJS. Now building with AI." `howIWork`: the three paragraphs from spec §2.4, each prefixed `TODO (owner voice): `. `photography`: `'TODO one line on what you like to shoot'`.
- `stories.ts`: spec §2.2 table. Results: `'TODO result: users, cards issued, launch date'`, `'TODO result: e.g. fewer manual fixes per week'`, `'Sub-second answers. TODO who used it and how often'`, `'TODO result: e.g. purchases processed, launch date'`. Stack arrays from the "Stack line" column.
- `now.ts`: `updated: '2026-12'`; items Building `'This town, and TODO an AI project'`, Learning `'TODO e.g. LLM apps, agents, Python'`, Based in `'Johor Bahru, Malaysia. TODO remote or relocation'`, Looking for `'Software developer or AI developer roles'`.
- `projects.ts`: order this-site, home-server, overwatch-editor. Summaries from spec §2.3 for the first two. Overwatch: title `'Overwatch auto-editor'`, year 2026, summary `'TODO description: a desktop app that turns my Overwatch gameplay recordings into edited clips.'`, stack `['Desktop app', 'AI-assisted']`, highlights `[]`, links `{ repo: 'TODO github link' }`.
- `skills.ts`: `featured: true` on the twelve. Leave every other field alone.
- `validate.ts`: the three rules from Step 1.
- `lib/seo.ts` `SITE_TITLE`, `app/layout.tsx` `TITLE`, `app/opengraph-image.tsx` `alt`: "Husny Musharraf, software developer".
- `lib/url.ts`: move `isRealUrl`; update the three importers.

- [ ] **Step 4: Run the whole unit suite**

Run: `npx vitest run`
Expected: the new tests pass. Résumé tests that assert the old copy (e.g. `ContactBlock` "states the roles sought", Builds slugs) may fail; update their expectations to the new content only if trivial, otherwise leave them for Task 6, which deletes them. Note which ones you left in the commit message.

- [ ] **Step 5: Commit**

`git commit -m "feat(content): stories, now, featured stack and Software Developer positioning"`

---

### Task 2: Home shell, hero copy and top nav

**Files:**
- Modify: `app/page.tsx`, `components/landing/Hero.tsx`, `components/landing/SiteNav.tsx`, `app/globals.css`
- Create: `components/home/Section.tsx`
- Test: `tests/unit/landing/Hero.test.tsx`, `tests/unit/home/Section.test.tsx` (new)

**Interfaces:**
- Produces: `Section({ id, kicker, title, children, className? }: { id: string; kicker: string; title: string; children: ReactNode; className?: string })` renders `<section id={id} aria-labelledby={`${id}-h`} className="hsec …">` with `<p className="hsec-kicker">{kicker}</p><h2 id={`${id}-h`}>{title}</h2>` then children. Every later section uses it.
- Produces: page layout in `app/page.tsx`:

```tsx
<div className="home">
  <SiteNav content={content} />
  <main id="main" tabIndex={-1}>
    <SkyBackdrop className="landing-sky" life>
      <Hero content={content} />
    </SkyBackdrop>
    {/* Task 7 inserts SectionBar and the sections here */}
  </main>
</div>
```

`SiteNav` stays outside `<main>` and is positioned absolutely over the sky (`.home > .topnav { position: absolute; inset-inline: 0; top: 0; z-index: 3 }`), so the first screen looks exactly as today. `id="top"` goes on the hero wrapper.

- [ ] **Step 1: Write the failing tests**

In `Hero.test.tsx` replace "shows the pitch" and the résumé-button expectations with:

```tsx
it('shows the headline and pitch as one paragraph', () => {
  render(<Hero content={fixture} />)
  expect(screen.getByText(`${fixture.profile.headline} ${fixture.profile.pitch}`)).toBeTruthy()
})
it('shows the open-to badge', () => {
  render(<Hero content={fixture} />)
  expect(screen.getByText(fixture.profile.openTo)).toBeTruthy()
})
it('links See my work to #work and no longer links the résumé', () => {
  const { container } = render(<Hero content={fixture} />)
  expect(screen.getByRole('link', { name: 'See my work' }).getAttribute('href')).toBe('#work')
  expect(container.querySelector('a[href^="/resume"]')).toBeNull()
})
it('has a scroll cue hidden from assistive tech', () => {
  const { container } = render(<Hero content={fixture} />)
  expect(container.querySelector('.home-cue')?.getAttribute('aria-hidden')).toBe('true')
})
```

Add a `SiteNav` test: links are `#projects`, `#work`, `#contact`; Photos (`#beyond`) only when `media` has a photo; no `/resume` hrefs.

`tests/unit/home/Section.test.tsx`: renders an h2 labelled by id, the kicker before it, and `aria-labelledby` matches.

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run tests/unit/landing tests/unit/home`
Expected: FAIL.

- [ ] **Step 3: Implement**

- Hero: pitch paragraph text is `` `${headline} ${pitch}` ``; badge `<p className="home-open"><span aria-hidden="true" className="home-open-dot" />{openTo}</p>` under it; first CTA `<Button href="#work" variant="lantern">See my work</Button>` (keep `PlaySoon`/`PlayButton` logic and `ContactLinks`); a `<div className="home-cue" aria-hidden="true">Scroll for my work</div>` at the bottom of `.landing-copy`.
- SiteNav: Work → `#work`, Projects → `#projects`, Photos → `#beyond` (only when `media.some(m => m.kind === 'photo')`), Contact → `#contact`.
- CSS: `.home`, `.home > .topnav`, `.home-open`, `.home-cue` (bobbing arrow `@keyframes home-bob`), `.hsec`, `.hsec-kicker`. Kicker uses the display font in `--color-glow`; h2 matches the existing `.qh` size. Copy styles from the mockup, mapped to tokens.

- [ ] **Step 4: Run tests, then look at it**

Run: `npx vitest run` → PASS (résumé leftovers as noted in Task 1).
Start `block-town-dev` from `.claude/launch.json`, open `/` at 1280×720 and 360×740, and screenshot the first screen. It must look like the current landing plus the badge and cue. The existing `tests/e2e/landing.spec.ts` "above the fold" and `landing-contrast.spec.ts` must pass: `npx playwright test tests/e2e/landing.spec.ts tests/e2e/landing-contrast.spec.ts`. Update the two focus tests in `landing.spec.ts` that look for "Read the résumé" to look for "See my work".

- [ ] **Step 5: Commit**

`git commit -m "feat(home): hero says Software Developer, open-to badge, See my work, on-page nav"`

---

### Task 3: Things I've built (stories and retry belt)

**Files:**
- Create: `components/home/Work.tsx`, `components/home/StoryCard.tsx`, `components/home/RetryBelt.tsx`
- Modify: `app/globals.css`
- Test: `tests/unit/home/Work.test.tsx`

**Interfaces:**
- Consumes: `Section`, `Story`, `content.stories`
- Produces: `Work({ stories }: { stories: Story[] })` → `<Section id="work" kicker="The workshop" title="Things I've built">`. `StoryCard({ story, belt? }: { story: Story; belt?: boolean })`. `RetryBelt()` (no props, `aria-hidden`).

- [ ] **Step 1: Write the failing tests**

- the lede text from spec §2.2 renders
- one `article` per story, each with an h3 title and a `dl` whose `dt`s read exactly `Problem`, `What I did`, `Result`
- the stack line joins `story.stack` with ` · `
- exactly one `.home-belt`, inside the card titled "Jobs that retry instead of failing", with `aria-hidden="true"`
- no dates (`/\b20\d\d\b/`) and no company name (`Clarity`) in the section text

- [ ] **Step 2: Run, see it fail** (`npx vitest run tests/unit/home/Work.test.tsx`)

- [ ] **Step 3: Implement**

Belt: a `.home-belt` box, `container-type: inline-size`, with a tread, a "retry" bin at ~62% of the width, a "done" mark at the right, and four `span.home-job`. Three ride across (`@keyframes home-ride`); one (`.home-job-retry`) drops into the bin, turns `#e86a5a`, pops back up and continues (`@keyframes home-retry`; see the mockup's `fail` keyframes for timings). Under reduced motion, every job rests on the belt at fixed left offsets (10%, 30%, 50%, 80%). Cards: `Bevel` from `components/ui/Bevel`, two columns ≥ 721 px, one below.

- [ ] **Step 4: Run, see it pass**

- [ ] **Step 5: Commit** — `feat(home): Things I've built with problem, what I did, result and a retry belt`

---

### Task 4: Side projects, How I work + Now, Away from the keyboard, Stack

**Files:**
- Create: `components/home/Projects.tsx`, `components/home/ProjectCard.tsx` (moved from `components/resume/ProjectCard.tsx`), `components/home/About.tsx`, `components/home/Beyond.tsx`, `components/home/Stack.tsx`, `components/home/format.ts`
- Modify: `app/globals.css`
- Test: `tests/unit/home/sections.test.tsx`

**Interfaces:**
- Consumes: `Section`, `Project`, `Profile`, `Now`, `Cat`, `Media`, `Skill`, `isRealUrl`, `IsoArt`, `buildThumb`, `catNap`
- Produces:
  - `Projects({ projects }: { projects: Project[] })` → id `projects`, kicker "The builds yard", title "Side projects"
  - `ProjectCard({ project }: { project: Project })`: `project.image` → `<img src width height alt loading="lazy">`, else `IsoArt(buildThumb(slug))`. Links "Code" (repo) and "Live" (live) only when `isRealUrl`.
  - `About({ profile, now }: { profile: Profile; now: Now })` → id `about`, kicker "The rooftop", title "How I work, and what I'm up to"
  - `monthLabel(ym: string): string` in `components/home/format.ts`, so `'2026-12'` → `'December 2026'`
  - `Beyond({ cats, media, photography }: { cats: Cat[]; media: Media[]; photography?: string })` → id `beyond`, kicker "The darkroom", title "Away from the keyboard"
  - `Stack({ skills }: { skills: Skill[] })` → id `stack`, kicker "The toolbox", title "What I work with"

- [ ] **Step 1: Write the failing tests**

- **Projects:**
  - three articles in content order, each with an h3
  - a TODO repo renders no "Code" link
  - a real repo renders `Code` with `target="_blank"` and `rel="noopener noreferrer"`
  - an `image` renders an `img` with its alt; without one, an `aria-hidden` block scene
- **About:**
  - renders each `howIWork` paragraph
  - renders a `dl` (or list) with the four Now labels
  - renders `Updated December 2026`
  - `monthLabel('2026-01')` is `'January 2026'`
- **Beyond:**
  - the cat name from `content.cats[0].name` and the sentence "Lives here too."
  - no `img` and no `.home-photos` when `media` has no photos
  - with 4 photos, exactly 3 `img`s with their captions as alt
  - the photography line shows when given
- **Stack:**
  - group headings "Front end and mobile", "Back end and data", "Tools", in that order
  - exactly the featured skills, 12 items
  - no year text (`/\d+\s*y/`) and no "core" text
  - an "AI" group appears only when a featured skill has group `ai`

- [ ] **Step 2: Run, see it fail**

- [ ] **Step 3: Implement**

- Stack grouping:
  - frontend + mobile → "Front end and mobile"
  - backend + data → "Back end and data"
  - tools → "Tools"
  - ai → "AI"
  - Empty groups don't render. Each chip shows a 10 px swatch in `skill.color` with `aria-hidden`.
- Beyond: `IsoArt(catNap(cats[0].coat))`, with the cat card spanning the row when there are no photos. Photos sit in print-style frames.
- Layout:
  - projects: three columns ≥ 721 px, otherwise one
  - About: two panels ≥ 721 px
  - Now: render as a `dl`

- [ ] **Step 4: Run, see it pass**

- [ ] **Step 5: Commit** — `feat(home): side projects, how I work and now, away from the keyboard, stack`

---

### Task 5: Contact, Copy email island, footer

**Files:**
- Create: `components/home/Contact.tsx`, `components/home/CopyEmail.tsx` (`'use client'`), `components/home/Footer.tsx` (moved from `components/resume/Footer.tsx`)
- Modify: `app/globals.css`
- Test: `tests/unit/home/contact.test.tsx`

**Interfaces:**
- Consumes: `Section`, `EmailLink`, `ContactLinks`-style buttons (`Button`), `Contact`, `Cat`
- Produces:
  - `Contact({ contact, cats }: { contact: Contact; cats: Cat[] })` → id `contact`, kicker "The post office", title "Let's talk"
  - `CopyEmail({ sourceId }: { sourceId: string })`: copies `document.getElementById(sourceId)?.textContent` on click. Renders with the `hidden` attribute until mounted. The label shows "Copied" for 1500 ms on success. If the clipboard is refused, it selects the source's text and shows "Press Ctrl+C".
  - `Footer({ projects? })`: unchanged behaviour, adds a first line `© {new Date().getFullYear()} Husny Musharraf` (owner name from `content.profile.name`).

- [ ] **Step 1: Write the failing tests**

- lede is "Hiring for a software or AI developer? Or just want to say hi to {cat}? Email is the fastest way to reach me." with the cat name from content
- `renderToStaticMarkup(<Contact …/>)` does **not** contain the plain email string, and does contain a `mailto:` href (encoded)
- the email link has `id="contact-email"`; `CopyEmail` gets `sourceId="contact-email"`
- LinkedIn and GitHub links render, each with `target="_blank"`
- the mailbox art is `aria-hidden`
- `CopyEmail` (RTL with a stubbed `navigator.clipboard.writeText`):
  - the button is not hidden after mount
  - a click calls `writeText` with the source text, then shows "Copied"
  - a rejected `writeText` shows "Press Ctrl+C"
- no text matches a phone pattern (`/\+?\d[\d\s-]{8,}/`)

`EmailLink` needs an `id` prop for this: add `id?: string` and emit it on the `<a>` (escape with `escapeAttr`). Add a test for it in `tests/unit/contact/ContactLinks.test.tsx`.

- [ ] **Step 2: Run, see it fail**

- [ ] **Step 3: Implement**

Use the address itself as the link text: `EmailLink` without children renders the encoded address. Style the link as a selectable box (`.home-mail`). The block mailbox reuses voxel props, or is a simple CSS block box like the mockup. It's hidden under 721 px.

- [ ] **Step 4: Run, see it pass**

- [ ] **Step 5: Commit** — `feat(home): Let's talk with a copy-email button that never ships the plain address`

---

### Task 6: Retire /resume

**Files:**
- Modify: `next.config.ts`, `app/sitemap.ts`, `world/hud/Hud.tsx`, `components/play/PlayClient.tsx`, `tests/unit/no-3d-on-2d-pages.test.ts`, `tests/unit/seo/sitemap.test.ts`, `tests/unit/seo/page-metadata.test.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/seo.spec.ts`, `app/globals.css`
- Delete: `app/resume/`, `components/resume/` (everything left after Tasks 1, 4 and 5 moved what's reused), `tests/unit/resume/`, `tests/e2e/resume.spec.ts`
- Test: `tests/unit/seo/redirects.test.ts` (new)

**Interfaces:**
- Produces: `next.config.ts` `redirects()` returning `[{ source: '/resume', destination: '/', permanent: true }]`.

- [ ] **Step 1: Write the failing tests**

- `redirects.test.ts`: `await nextConfig.redirects!()` equals that array.
- `sitemap.test.ts`:
  - with play off, the sitemap is `[`${SITE_URL}/`]`
  - with play on, it adds `/play`
- `page-metadata.test.ts`: drop the `/resume` metadata block; the SITE_URL test compares `slice(0, 1)`.
- `no-3d-on-2d-pages.test.ts`: the targets drop `app/resume` and `components/resume` and add `components/home`. The ALLOWED exception is unchanged.

- [ ] **Step 2: Run, see it fail**

- [ ] **Step 3: Implement**

- Add the redirect and update the sitemap.
- In `Hud.tsx` and `PlayClient.tsx`:
  - `'/resume'` becomes `'/#work'`
  - a link labelled "Résumé" or "Open the résumé" becomes "My work"
  - Keep the existing tests for those files green, updating their expected href and label.
- Delete the résumé route, the unused components and their tests.
- Remove the CSS that only they used. Grep each class before deleting it:
  - `.qv`, `.qhero`, `.qh`, `.questlog`, `.qrole`, `.inv`, `.adv`, `.rnav` and `html:has(.rnav)`
  - the résumé hero, fact chips, `.resume-footer`
  - `resume-` keyframes
- Keep `.grass-divider`, `.build` and `.contact-cat` if `components/home` uses them, or rename them to `home-` versions. Either way, grep that no class used by `components/home` or `world/` is removed.
- `a11y.spec.ts` and `seo.spec.ts`: path list `['/']`.

- [ ] **Step 4: Run everything**

Run: `npx vitest run` → PASS. Run `npx tsc --noEmit` → no errors. Run `npx eslint` → clean.

- [ ] **Step 5: Commit** — `refactor: retire /resume (permanent redirect home) and remove its components`

---

### Task 7: Assemble the page, section bar, end-to-end

**Files:**
- Create: `components/home/SectionBar.tsx`, `components/home/SectionSpy.tsx` (`'use client'`), `tests/e2e/home.spec.ts`
- Modify: `app/page.tsx`, `app/globals.css`, `README.md`
- Test: `tests/unit/home/SectionBar.test.tsx`

**Interfaces:**
- Consumes: every section from Tasks 3–5, `GrassDivider` (moved to `components/home/GrassDivider.tsx` in Task 6 if it was still in `components/resume`)
- Produces:
  - `SectionBar({ name }: { name: string })`: `<nav aria-label="Sections" className="hbar">`. It holds `<a href="#top" className="hbar-home">{name}</a>`, then the Work, Projects, About, Stack and Contact links, then `<SectionSpy ids={['work','projects','about','stack','contact']} />`.
  - `SectionSpy({ ids }: { ids: string[] })`: renders `null`. Its effect builds one `IntersectionObserver` (`rootMargin: '-45% 0px -50% 0px'`) over those ids. On each intersecting entry it sets `aria-current="true"` on `nav[aria-label="Sections"] a[href="#<id>"]` and removes it from the other links. It disconnects on unmount.

- [ ] **Step 1: Write the failing tests**

`SectionBar.test.tsx`, with a stub `IntersectionObserver` that captures its callback:
- the link order and hrefs are as above
- firing an entry for `stack` gives only the Stack link `aria-current="true"`
- unmount calls `disconnect`

`tests/e2e/home.spec.ts` (desktop and mobile projects):
- `/` has one h1 and h2s in this order: "Things I've built", "Side projects", "How I work, and what I'm up to", "Away from the keyboard", "What I work with", "Let's talk"
- for each bar link at 1280×720 and 360×740: click it, wait for the scroll to settle, then the target h2's top is ≥ the bar's bottom and it is in the viewport
- the bar is still at `top: 0` after scrolling to the contact section
- `GET /resume` returns 308 to `/` (`request.get('/resume', { maxRedirects: 0 })`)
- `page.goto('/resume#contact')` ends on `/#contact`, with the "Let's talk" h2 in view
- reduced motion: `.home-job` and `.home-cue` `animationName` is `none`
- JS disabled:
  - every h2 is present
  - the bar links work as anchors
  - `a[href^="mailto:"]` exists in `#contact`
  - no visible "Copy email" button
- 360 px: no horizontal scroll
- Copy email (chromium, granting the `clipboard-read` and `clipboard-write` permissions): clicking it shows "Copied", and the clipboard text equals the email link's text

- [ ] **Step 2: Run, see it fail**

Run: `npx vitest run tests/unit/home/SectionBar.test.tsx` and `npx playwright test tests/e2e/home.spec.ts`.

- [ ] **Step 3: Implement**

- **`app/page.tsx` order inside `<main>`:**
  1. the hero sky, then `SectionBar`
  2. `Work`, then a `GrassDivider`
  3. `Projects`, `GrassDivider`
  4. `About`, `GrassDivider`
  5. `Beyond`, `GrassDivider`
  6. `Stack`, `GrassDivider`
  7. `Contact`
  - Then `Footer` after `</main>`.
  - Each section gets the content it needs.
- **Bar CSS:**
  - `position: sticky; top: 0; z-index: 10` on an ink background with a `--color-plum` border
  - the current link is underlined in lantern
  - on phones the name takes the full first row
- **Scroll padding:** `html:has(.hbar) { scroll-padding-top: <bar height + 12px> }` for each breakpoint. Measure the bar's real height at 1280 and 360 widths and use those numbers.
- **Page background** below the sky is `--color-ink`. The sections are capped at a readable max width and centred, with the side gutters used on the old résumé page.
- **Metadata for `/`:** description is `` `${headline} ${pitch}` ``.
- **README:**
  - `/` describes the one-scroll page
  - `/resume` is listed as "redirects to `/`"
  - the Highlights line becomes "Two tiny client islands (section highlight and copy email); everything else is server-rendered"
  - the content table gains `stories.ts` and `now.ts` and the `featured` flag
  - "Before launch" gains:
    - the four story results
    - "How I work" in the owner's voice
    - Now: Building, Learning, Based in
    - one line on photography, plus up to three photos
    - per side project: a UI screenshot, an updated description and a GitHub link
  - drop the Vue workshop item

- [ ] **Step 4: Run the full suite and the quality bar**

- `npx vitest run`: PASS.
- `npx playwright test`: PASS (play tests remain skipped while closed).
- `npx tsc --noEmit` and `npx eslint`: clean.
- Production build with the release guard off: `npm run build`. It should succeed; the release guard only runs with `RELEASE=1`.
- Lighthouse on `npm start`, desktop and mobile: performance 100 desktop and ≥ 95 mobile, CLS 0, accessibility 100. Record the numbers in the commit message.
- Measure the client islands: confirm the two island chunks add under 2 KB gzip of our code. Use `.next` build output, or the network panel on `/`.
- Screenshot `/` scrolled through at 1280 and 360 widths for the owner.

- [ ] **Step 5: Commit**

`git commit -m "feat(home): section bar with live highlight, assembled one-scroll home, e2e and README"`
