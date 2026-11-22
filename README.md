# Block Town

Husny's portfolio site, built as a small block-style pixel town. Phase 1 is the landing page (`/`) and a plain resume view (`/resume`). Phase 2, the 3D town at `/play`, comes next.

Stack: Next.js 16 (App Router), React 19, Tailwind 4, TypeScript. Both pages are server-rendered with no client components except the optional analytics script.

This Next.js version has breaking changes from older releases. Check `node_modules/next/dist/docs/` before using an API you are unsure about.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build. Runs the release guard first (`prebuild`) |
| `npm start` | Serve the production build |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end, accessibility and responsive checks (Playwright) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

Playwright needs a browser once: `npx playwright install chromium`.

## Edit the content

All copy lives in typed files under `content/`. Edit them, not the components.

- `profile.ts`: name, headline, pitch, intro paragraph
- `experience.ts`, `projects.ts`, `ai.ts`, `skills.ts`, `education.ts`, `achievements.ts`, `media.ts`, `cats.ts`, `features.ts`
- `cats.ts`: one entry per cat, shown as a named block model on the résumé (first cat: Lonnie Lorem). Add an optional `coat` of 6-digit hex colours to recolour a cat; without it the cat is the default silver tabby
- `contact.ts`: email, GitHub, résumé PDF link
- `index.ts` combines all content into one object
- `types.ts` defines the shapes. `validate.ts` checks them.

Optional sections (GitHub link, résumé PDF, media, AI) disappear when empty, so there are no dead links or empty headings.

Privacy: the phone number and street address are never rendered. Location is "Johor Bahru, Malaysia". The email is HTML-entity-encoded, so the raw address is not in the page source.

## Environment variables

Copy `.env.example` to `.env.local` for local work. In production, set them in Vercel.

| Name | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes, for production | Full https origin, no trailing slash. Used for canonicals, Open Graph, sitemap, robots. Falls back to `http://localhost:3000` when unset. A trailing slash is stripped automatically (`lib/site.ts`) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | No | Umami Cloud website id. When empty, no analytics script is added |

Never commit real ids or secrets. `.env*` is ignored by version control except `.env.example`.

## Release guard

Any `TODO` string in `content/` fails the build when `VERCEL_ENV=production` or `RELEASE=1`. In those modes `NEXT_PUBLIC_SITE_URL` must also be set and start with `https://`, and its host cannot be `example.com`, `localhost` or `127.0.0.1`. The check is `tests/unit/content/release.test.ts` and runs as `prebuild`, so a production deploy only succeeds once it passes. Outside release mode, TODOs are allowed so you can work on the site.

The guard reads real environment variables only (`RELEASE`, `VERCEL_ENV`, `NEXT_PUBLIC_SITE_URL`), not `.env` files. On Vercel the build command must stay `npm run build` so `prebuild` runs; overriding it skips the guard.

Check it any time:

PowerShell:

```powershell
$env:RELEASE='1'; $env:NEXT_PUBLIC_SITE_URL='https://your-domain.tld'; npx vitest run tests/unit/content/release.test.ts
Remove-Item Env:RELEASE, Env:NEXT_PUBLIC_SITE_URL
```

Git Bash / macOS / Linux:

```bash
RELEASE=1 NEXT_PUBLIC_SITE_URL=https://your-domain.tld npx vitest run tests/unit/content/release.test.ts
```

## Assets and licensing

- Display font Jersey 15 is OFL-licensed and committed in `assets/fonts/` with its license (`OFL.txt`).
- Body font IBM Plex Mono is loaded through `next/font/google`.
- All other art is original or CC0. Do not add Minecraft or Stray logos, fonts, textures or creatures, and nothing with a non-CC0 license.

## Design docs

Under `docs/superpowers/`:

- `specs/2026-11-22-cat-city-portfolio-design.md`: design spec
- `plans/2026-11-22-phase-1-landing-resume.md`: Phase 1 plan
- `mockups/block-town.html`: the current visual mockup (`neon-cat-city-superseded.html` is the old direction)

## Before launch

Owner steps. None of these are automated.

1. Create the GitHub repo and push this branch.
2. Import the repo into Vercel.
3. Set `NEXT_PUBLIC_SITE_URL` in Vercel to your real production https URL.
4. Create an Umami Cloud site and set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in Vercel.
5. Replace the placeholders the release guard reports (current output below):
   - `projects[1].links.live` (`content/projects.ts`): URL of the Vue app
   - `projects[2].links.repo` (`content/projects.ts`): URL of this repo
   - `contact.github` (`content/contact.ts`): GitHub profile URL
   - `contact.resumeUrl` (`content/contact.ts`): web-safe résumé PDF without phone number or address (put it in `public/` and link to it)
6. Confirm skill years in `content/skills.ts` (`TODO confirm years`). Years beyond the core four are estimates.
7. Confirm the headline ("I build payment systems that don't drop a cent.") and the pitch line in `content/profile.ts`. They are proposed copy.
8. Confirm the intro paragraph in `content/profile.ts`. It is a first-person paraphrase.
9. Run the release check and make sure it passes.

Release check output today (as of 2026-11-22):

```
$ RELEASE=1 npx vitest run tests/unit/content/release.test.ts
 FAIL  content has no release errors
  projects[1].links.live: contains TODO
  projects[2].links.repo: contains TODO
  contact.github: contains TODO
  contact.resumeUrl: contains TODO
 FAIL  NEXT_PUBLIC_SITE_URL is set to a real https URL
  Set NEXT_PUBLIC_SITE_URL to your production https URL (for example https://your-domain.tld); otherwise canonicals fall back to localhost.
```

Note: the `TODO confirm years` comment in `content/skills.ts` is a code comment, so the guard does not catch it. Check it by hand.
