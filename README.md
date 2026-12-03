# munshyn.com

The personal portfolio of **Husny Musharraf**, a software developer. It's built as **Block Town**: a small block-built town at dusk in a **Teal dusk** palette, retro pixel type, and chunky bevelled UI. My cat, Lonnie Lorrem, lives here too.

- **`/`**: one long scroll. A cat yard at dusk opens the page (my cats walk, nap and blink under a drifting teal sky, with my name, role and pitch). Below it, a sticky section bar with a live highlight leads through Things I've built, Side projects, How I work and what I'm up to, Away from the keyboard, What I work with, and Let's talk. All CSS motion, off when reduced motion is requested.
- **`/resume`**: redirects to `/`.
- **`/play`** *(coming soon)*: a 3D town you explore as Lonnie, with WASD on desktop and a joystick on mobile. Every shop sign and poster is part of my résumé. It's built but closed for now (`content/features.ts`).

## Highlights

- **Two tiny client islands (section highlight and copy email); everything else is server-rendered.** The pages are React Server Components. The block art is drawn as SVG on the server by a small isometric voxel renderer (`lib/voxel`). The landing motion is pure CSS and turns off when your system asks for reduced motion.
- **One content source.** Everything I say about myself lives in typed files under `content/`, and the pages (and later the 3D town) read from it.
- **Release guard.** A production build fails if any placeholder (`TODO`) is left in the content, a phone-number-like string appears, or the site URL is missing or a placeholder.
- **Privacy by default.** No phone number or street address. The email is HTML-entity-encoded, so it isn't sitting in the page source for scrapers.
- **Tested.**
  - Vitest unit tests.
  - Playwright end-to-end tests on desktop and mobile, covering 360px layouts, keyboard focus, JS-disabled email links and SEO tags.
  - axe accessibility scans.
  - A screenshot-based contrast check for text on the gradient sky.

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · Vitest + Testing Library · Playwright + axe · Umami analytics (optional). Phase 2 adds React Three Fiber and Rapier.

> This Next.js version has breaking changes from older releases. Before using an API you're unsure about, check `node_modules/next/dist/docs/`.

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build. Runs the release guard first (`prebuild`) |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end, accessibility and responsive tests (Playwright) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

Playwright needs its browser once: `npx playwright install chromium`.

## Project structure

```
app/                 routes: / (the one-scroll home), /resume (redirect), /play, OG image, icon, robots, sitemap
world/               the 3D town (React Three Fiber + Rapier), loaded only by /play
  logic/             pure rules: movement, layout, districts, picking, quality tiers
  models/            the town and signs, generated in code
  scene/, hud/       3D scene pieces and the DOM HUD and panels
components/
  play/              /play shell: loader, WebGL check, fallback
  landing/           hero, nav and the Play button island
  home/              the home page sections, section bar and its two client islands
  ui/                bevelled panels, buttons, item slots, sky backdrop, IsoArt
  contact/           encoded email link and contact buttons
content/             all copy and data (typed), plus the validator
lib/
  voxel/             voxel models (the cat, HUSNY letters, props) and the isometric SVG renderer
  seo.ts, site.ts    per-page metadata and the site URL
tests/unit, tests/e2e
docs/superpowers/    design spec, implementation plan and mockups
assets/fonts/        Jersey 15 (OFL), used by the OG image
```

## Play

`/play` is a small block town at dusk. You walk Lonnie around it and read the shop signs, builds and posters, which all come from `content/`. The camera sits above at an angle and follows her. Blocks between the camera and the cat fade out, and the cat shows as a silhouette behind walls.

| Input | What it does |
| --- | --- |
| `W` `A` `S` `D` or arrow keys | Walk (relative to the screen) |
| `Space` | Jump (optional: Lonnie hops up 1-block steps on her own) |
| `E` or `Enter` | Read the sign or build you're standing next to |
| `Shift` | Run |
| `M` | Meow |
| `R` | Go to the home page's work section |
| `Esc` | Close a panel |
| Hotbar (click, or Tab and Enter) | Fast travel to a district |

On a phone it's one thumb, never two:

| Gesture | What it does |
| --- | --- |
| Drag | Walk, with a floating stick |
| Tap the ground | Walk there |
| Tap a sign | Read it |
| Tap the cat | Meow |
| Tap the hotbar | Fast travel |

Notes:

- The 3D code only loads on `/play`. The Play button only renders on `/` when the town is open (`content/features.ts`): it's a normal link, and once the browser is idle it warms the game chunk and fills a block progress bar. The two client islands on `/` are the section highlight and copy email.
- Quality tiers (Low, High) drop automatically on a slow device. Bloom is High only, and touch devices render without shadows.
- `prefers-reduced-motion` turns off camera easing, idle animation and panel slides.
- With no WebGL, `/play` shows a message and a link to the home page's work section ("My work").
- `node scripts/measure-play-bundle.mjs` builds, serves and measures the first-playable JS and wasm (budget: 3 MB gzip).

## Editing the content

Edit the files in `content/`, not the components.

| File | What's in it |
| --- | --- |
| `profile.ts` | Name, headline, pitch, intro, location |
| `experience.ts` | Roles, newest first |
| `projects.ts` | Side projects, with links |
| `stories.ts` | The "Things I've built" stories: problem, what I did, result |
| `now.ts` | What I'm building and learning, and where I'm based |
| `skills.ts` | Inventory. The `featured` flag picks the twelve stack chips shown on the home page |
| `education.ts`, `achievements.ts` | Degrees and unlocked achievements |
| `cats.ts` | One entry per cat, shown as a named block model. Add an optional `coat` of 6-digit hex colours to give a cat its own look |
| `ai.ts`, `media.ts` | AI projects and photos/videos. Their sections stay hidden while these are empty |
| `contact.ts` | Email, LinkedIn, GitHub, résumé PDF |
| `features.ts` | Feature flags. `play` opens the 3D town. While it's `false`, the Play buttons say "Coming soon" and `/play` redirects home |

`types.ts` defines the shapes, `validate.ts` checks them, and `index.ts` combines everything. Optional links and sections disappear when they're empty, so there are no dead links or empty headings.

## Environment variables

Copy `.env.example` to `.env.local` for local work. In production, set them in Vercel.

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Full https origin, e.g. `https://munshyn.com`. Used for canonical URLs, Open Graph, the sitemap and robots. Falls back to `http://localhost:3000` when unset; a trailing slash is stripped |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | No | Umami Cloud website id. When empty, no analytics script loads |

Never commit real ids or secrets. `.env*` files are git-ignored, except `.env.example`.

## Release guard

When `VERCEL_ENV=production` or `RELEASE=1`, `prebuild` runs `tests/unit/content/release.test.ts`. The build fails if:

- any string in `content/` contains `TODO`
- something that looks like a phone number appears in the content
- `NEXT_PUBLIC_SITE_URL` is missing, isn't `https://`, isn't a valid URL, or uses a placeholder host (`example.com`, `your-domain.tld`, `localhost`)

The guard reads real environment variables only, not `.env` files. On Vercel, keep the build command as `npm run build` so `prebuild` runs.

Run it by hand:

```powershell
# PowerShell
$env:RELEASE='1'; $env:NEXT_PUBLIC_SITE_URL='https://munshyn.com'; npx vitest run tests/unit/content/release.test.ts
Remove-Item Env:RELEASE, Env:NEXT_PUBLIC_SITE_URL
```

```bash
# Git Bash / macOS / Linux
RELEASE=1 NEXT_PUBLIC_SITE_URL=https://munshyn.com npx vitest run tests/unit/content/release.test.ts
```

## Deploying

1. Import this repo into Vercel and keep the default build command.
2. Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://munshyn.com`) and, optionally, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
3. Point the domain at Vercel.

Production deploys stay blocked until the release guard passes.

### Before launch

- [ ] `content/stories.ts`: fill in the four story results
- [ ] `content/profile.ts` (`howIWork`): write "How I work" in my own voice
- [ ] `content/now.ts`: Building, Learning, Based in
- [ ] `content/profile.ts`: one line on photography, plus up to three photos in `content/media.ts`
- [ ] `content/projects.ts`: for each side project, a UI screenshot, an updated description, a GitHub link and the stack (the Overwatch card's stack chips are placeholders)
- [ ] `content/skills.ts`: confirm the years for skills beyond the core four (marked with a `TODO confirm years` comment, which the guard can't see)
- [ ] `content/profile.ts`: confirm the headline, pitch and the shortened intro copy
- [ ] `content/profile.ts`: add the slogan
- [ ] Use one consistent job title across the headline, résumé and metadata
- [ ] Add employment status and end date for the current role
- [ ] Add real metrics for the experience bullets
- [ ] Create the Umami site (optional)

## Design

The full design lives in `docs/superpowers/`:

- `specs/2026-11-22-cat-city-portfolio-design.md`: the design spec (vision, town layout, art direction, phases)
- `plans/2026-11-22-phase-1-landing-resume.md`: the Phase 1 implementation plan
- `mockups/block-town.html`: the approved visual mockup. Open it in a browser. `neon-cat-city-superseded.html` is the earlier direction.

## Roadmap

- **Phase 1:** landing page and résumé view. ✅ (refreshed: cat yard landing, Teal dusk palette, company-grouped résumé with section nav)
- **Phase 2:** the 3D town at `/play`: Lonnie's controls and camera, HUD and sign panels, Rooftop, Market Street, Plaza, Builds Yard, Signal Tower. ✅
- **Phase 3:** the full town: The Exchange, Darkroom, Cat Café, The Lab (AI work), NPC cats, sound, easter eggs.

## Credits and licensing

- **Fonts:** [Jersey 15](https://fonts.google.com/specimen/Jersey+15) and [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), both under the SIL Open Font License. The Jersey 15 file and its licence are in `assets/fonts/`.
- **Art:** all block art and models are original and generated in code.
- **Inspiration:** the voxel look is a genre. This project uses no Minecraft or Stray logos, fonts, textures, creatures or UI.
- **Code:** © Husny Musharraf. Feel free to read it and learn from it. Please don't redeploy it as your own portfolio.
