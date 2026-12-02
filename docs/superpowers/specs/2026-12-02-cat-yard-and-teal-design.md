# Cat yard landing and teal dusk: design

**Date:** 2026-12-02
**Status:** approved by the owner, 2026-12-02
**Builds on:** `2026-11-22-cat-city-portfolio-design.md` (Block Town) and the Phase 2 town (merged 2026-11-23)
**Mockup:** `docs/superpowers/mockups/landing-motion.html`. Serve it with the `mockups` config in `.claude/launch.json` and open `http://localhost:3300/landing-motion.html`. The sky buttons switch palettes; **Teal dusk** is the chosen one.

## 1. Intent

The owner reviewed the live landing page and found two problems:

- it is too static
- its purple palette reads as generic

The page should feel alive and personal. It should be a small place where the owner's cats play, under a dusk sky that doesn't look like every other dark-purple portfolio. Recruiters still see the name, the role, the pitch and the buttons first. The motion is charm, not a barrier.

Success means three things:

- A first-time visitor sees the cats moving and the sky drifting within a second or two.
- The page still scores 100 or near it on Lighthouse.
- `/`, `/resume` and `/play` look like one site in one palette.

## 2. Goals

1. **Cat yard scene** replaces the HUSNY block sign. It is a voxel yard containing:
   - a cat tree with a bed on top, standing on a wooden deck
   - a box stack, an open cardboard box and a scratching post
   - a cushion, a food bowl, and yarn balls (the red one rolls slowly)
   - lanterns at the corners
2. **Cats from `content/cats.ts` live in the yard.**
   - Cat 1 walks the front lane. It pauses at each end, turns round, hops now and then, flicks its tail and blinks.
   - Cat 2 wanders the middle lane, behind the front props.
   - Cat 3 naps on the cat-tree bed. Its eyes are closed, it breathes slowly, and a "z" floats up.
   - More cats than 3 are not shown on the landing page.
   - Each cat has a name tag that never mirrors. Cat 1's tag is always visible; the other tags show while those cats are paused.
   - Desktop shows up to 3 cats and phones show 1.
   - The cats walk at different speeds so they never move in step.
3. **The name is the heading again.**
   - "Hi, I'm" sits above the name.
   - The full name is shown big (h1).
   - The role sits below it in lantern gold, then the pitch, then the buttons.
   - Copy and buttons rise in with a short stagger.
4. **The sky** has:
   - three cloud layers drifting at 60s, 95s and 140s (they show on phones too; only the nearest layer is dropped there)
   - 13 twinkling stars
   - a slow horizon glow
   - two birds crossing
   - a few fireflies
   - a distant skyline whose windows light up one by one
5. **Teal dusk everywhere.**
   - Sky gradient: #163A48 at the top, #2C6A70 at about 72%, and #F2A98A at the horizon.
   - Horizon glow: #FFB98A.
   - Purple panels, outlines and dim text move to matching teal-ink values.
   - It applies to the landing page, `/resume`, the Open Graph image and the 3D town sky in `/play`.
   - Exact tokens come from the designer's remap (§7).
6. **The cat model loses its bell**, the block in front of the chest under the mouth. The collar stays. This changes the cat on `/`, `/resume` and `/play`.

## 3. Non-goals

- The 3D town's "see data by walking" redesign. It gets its own design next.
- Music and sound. That has its own design after the town.
- Clicking or petting cats on the landing page. It would need client JS, and Lonnie already meows in `/play`.
- Changing any résumé content facts.

## 4. Anti-goals (failure even if it "works")

- Motion that competes with the buttons, or anything moving near the button row.
- More than about three noticeable moving things at once once the intro settles.
- A layout shift, or a Lighthouse score that drops below 95.
- Text that fails contrast on the new sky. Cream body text must stay at 4.5:1 or better.
- Content that only appears through animation, so it is invisible when motion is off.

## 5. Constraints

- **No new client JS on `/`.** The only island stays `PlayButton`. The art stays server-rendered SVG via `lib/voxel/iso-svg.ts`.
- **Motion rules:**
  - animate only transform and opacity, plus the windows' fill change, which is one-shot
  - no animated `filter` on moving cats
  - `will-change` only on the three cloud layer wrappers
- **Reduced motion:** the existing global rule at `app/globals.css` stops everything. In the still state each element must look right:
  - cats sit at their start positions, facing forward
  - windows are lit
  - clouds sit at representative positions
  - the copy is visible
- **Accessibility:**
  - Every decorative layer is `aria-hidden`.
  - The scene has one `role="img"` with a label naming the yard and the cats.
  - The h1 is the full name.
  - WCAG 2.1 AA is met.
- **Content:** cats come only from `content/cats.ts`, and `coat` stays optional. The `CatCoat.bell` field is removed from the type, the validator and the tests.
- **Fonts and type:** Jersey 15 and IBM Plex Mono; nothing under 14px.
- **Budget:** the inline SVG for the whole hero should stay small, under about 60 KB of HTML, so LCP isn't hurt. The mockup is large only because it embeds a font and duplicate frames; the real build reuses `IsoArt`. Amended during build (pending owner confirmation): the landing hero's markup must stay under 115,000 characters raw and 25,000 bytes gzipped, and Lighthouse on / must stay at desktop 100 / mobile ≥ 95 performance with CLS 0. The earlier ~60 KB HTML figure is superseded.

## 6. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **A. Server-rendered SVG layers plus CSS animation** (chosen) | Zero JS. It reuses the existing renderer and the reduced-motion rule. Each moving cat needs two pre-rendered frames (facing +x and −x) and per-part classes (legs, tail, eyes). | Chosen. It fits the "no client JS on /" rule and the existing art pipeline. |
| B. Client canvas or React island animating sprites | Richer behaviour, such as cats reacting to the cursor, but it adds a hydration island and JS weight to a page that scores 100. | Rejected. Its cost is wrong for a recruiter landing page. |
| C. Pre-rendered sprite sheets with `steps()` | Looks authentic, but costs about 4× the SVG bytes per cat and scales badly to N cats. | Rejected. |

How A works, as proven in the mockup:

- The scene is a stack of absolutely positioned SVG layers that share one viewBox: base, back props, perched cat, mid-lane cat, front props, yarn, front-lane cat, lamps. Painter order across layers matches depth.
- A walking cat is a lane wrapper translated along the isometric +x vector. It has keyframes for walking, pausing, walking back and pausing. Two frames (facing forward and back) swap at the turn.
- Legs alternate with `steps()` only while walking. The tail and eyes animate independently.

## 7. Decisions made with the owner

- More motion, a cat yard instead of the HUSNY sign, and the cats from the owner's content (2026-12-02).
- No big HUSNY sign. The scene is a place for cats to play.
- The bell block is removed from the cat model.
- The palette is Teal dusk, applied everywhere: landing, résumé, OG image and the 3D town sky. Panels move from plum to teal-ink.
- The mockup above is the approved look.
- The résumé improvements in §8, all except print/PDF. The owner's reason: recruiters reach this site through his PDF résumé, so they already hold it.
- The teal token remap in §8.1 (the designer's numbers, reviewed 2026-12-02).

## 8. Teal remap and résumé improvements

### 8.1 Colour tokens (`app/globals.css` @theme and hard-coded values)

| Token | Old | New |
|---|---|---|
| ink | #1B1424 | #0B1E26 |
| plum (panel) | #2E2340 | #173B47 |
| plum-hi | #4A3A63 | #2F6470 |
| plum-lo | #170F22 | #0C2129 |
| dim | #B9AFC9 | #B9CFD0 |
| stone | #6F6A7E | #3F646D (bevels #908AA1 → #6A939B, #45405A → #274650) |
| sky-top | #5B4C9E | #163A48 |
| sky-mid (new) | #6E5AA8 (hard-coded) | #2C6A70, at 72% in every sky gradient |
| glow (new) | none | #FFB98A |

Cream, lantern, lantern-lo, brick, moss, sky-bottom and silver stay the same.

Hard-coded purples in `globals.css` change as follows:

| Use | Old | New |
|---|---|---|
| well | #20182E | #0F2A34 |
| well-hi | #3A2D50 | #2A4F5A |
| résumé page background | #241B33 | #112D38 |
| muted text | #A39AB4 | #9DB7BA |

Tokenise these values as you go.

Other files:
- `app/opengraph-image.tsx`: the teal gradient, and ink #0B1E26.
- `world/scene/Sky.tsx`:
  - TOP is #163A48 and MID is #2C6A70.
  - The hemisphere sky colour becomes about #A9D4DC.
- The town's purple voxels:
  - the tower and district colours (#3C2F63, #453873, #5A4A8A) become teal-slate: #1F4552, #27505E, #3D7480
  - the shop walls, roofs and doors in `signs.ts` become #5E7F86, #4C6A73, #10252D
  - the grey-violet stone family (#6E6A79, #7E7A8C, #5D5868, #8E8AA0) becomes cool grey: #66777C, #78898D, #53656B, #8CA0A4. This is in `scenes.ts`, `signs.ts`, `town.ts` and `districts.ts`.
- The cat's collar becomes #0E171B.
- The Atlassian skill colour becomes #2684FF.

Contrast rules:
- Cream on panel is 9.9:1.
- Dim on panel is 7.4:1.
- Cream on sky-mid is 5.1:1.
- Cream on stone is 5.3:1.
- **Never** use dim on panel-hi or on any sky.
- **Never** put cream text on the peach horizon.
- Existing tests that assert the old hex values are updated, not deleted.

### 8.2 Résumé page (`/resume`)

1. **Header**
   - The name is the h1.
   - A visible lantern subline gives the role and location.
   - A one-line pitch comes from `profile.pitch`.
   - A fact strip of 3–4 chips: years in fintech, the core stack, location, and "Open to roles".
   - The intro is cut to about 35 words.
   - The slogan stays as a pull-quote under the name until the owner decides on it.
   - The old link to "/" wrapping the name becomes a separate "Home" link in a header nav.
2. **Experience**
   - Roles at the same company are grouped under one company header with the overall span: Clarity Techworks, Sep 2023 to May 2026.
   - The titles inside it read as a promotion ladder.
   - Dates show month and year on one line.
   - Each role shows its top 3 bullets. The rest go in a native `<details>` ("Show more"), with no JS.
3. **Education**
   - A new section after Experience renders `content/education.ts`: school, degree, years, CGPA.
   - Achievements are trimmed to one line each.
4. **Section order:** Hero, Experience, Skills, Projects, AI (hidden while empty), Education and achievements, Cats and Media, Contact.
   - A plain-link section nav goes in the header: Experience, Skills, Projects, Contact. It has no JS.
5. **Headings**
   - The plain label is the heading and the game name is a small kicker: "Experience" with a "Quest log" tag, "Skills" with an "Inventory" tag.
   - Skills render grouped by their existing `group` field.
   - The legend sits above the grid.
   - Core skills get sr-only "core skill" text, so the gold frame isn't colour-only.
6. **Text size:** bullet and body text goes from 14px to 15–16px.
7. **Visual life, zero JS:**
   - a block-grass divider between sections, `aria-hidden`
   - the hero art becomes a mini cat yard matching the landing page
   - a small napping cat sits on top of the contact block, with a CSS blink or tail flick that stops under reduced motion
   - no stars or clouds on `/resume`
8. **Contact line:** "Open to software and AI engineering roles" replaces "open to roles in any industry".

**Builder's call:** the 600–860px projects grid moves to 2 columns.

**Not included:** a print stylesheet and a résumé PDF download. The `resumeUrl` TODO in `content/contact.ts` is removed (made empty) so it stops blocking the release guard, and the empty link already hides itself.

**Content questions for the owner.** These are not blocking. They are tracked in the README's before-launch list:
- employment status and end date
- real metrics for the bullets
- confirmed years for the non-core skills
- the slogan
- one consistent job title

## 8.3 Calls made while writing this (owner to check)

- **The HUSNY sign scene stays in the code.**
  - `heroScene()` still draws the Open Graph image and the owner's GitHub profile script (`scripts/github-profile/`, which is the owner's own work and is not touched).
  - It picks up the new cool-grey stone colours.
  - The landing page uses a new `yardScene` beside it.
- **The résumé's mini cat yard is a still picture,** a single `IsoArt`. The only motion on `/resume` is the napping cat on the contact block.
- **Where the cats go, in order of `content/cats.ts`:**
  - Cat 1 walks the front lane.
  - Cat 2 naps on the cat tree.
  - Cat 3 wanders the middle lane.
  - This fills the tree as soon as a second cat is added.
  - With one cat, which is the launch state, the tree is simply empty. There are no placeholder cats.
- **The fact strip is worked out from existing content,** so no new content fields are needed:
  - years in fintech from the role dates
  - the stack from the core skills
  - location from the profile
  - "Open to roles" as fixed copy
- **The shorter intro** (about 35 words) is drafted from the existing intro with no new facts. It is marked "Proposed copy" like the headline, for the owner to confirm. Achievements become one line by showing the title plus a shortened detail.

## 9. Left to the builder

- Exact prop shapes and positions, as long as no lane passes through a prop.
- Exact timings within the motion system:
  - entrances 320–500 ms
  - walk cycles 38–60 s
  - clouds 60–140 s
  - no ambient loop faster than 1 s except pixel steps
- How the per-part classes are emitted from `catModel`. An optional part tag on voxels is preferred over guessing by position.
- Moving any shared yard/cat helpers into `lib/voxel/models`.
- Tests:
  - the cats come from `content/cats.ts` (1 cat gives 1 lane; 4 cats still show at most 3)
  - the reduced-motion still state shows every element
  - no `bell` voxel remains
  - the h1 is the full name
  - the scene's accessible name
  - an e2e screenshot or contrast check on the teal sky, reusing the existing luminance check
