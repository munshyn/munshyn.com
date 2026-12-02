# Home page, one scroll: design

**Date:** 2026-12-03
**Status:** approved by the owner, 2026-12-03 (mockup v2)
**Builds on:** `2026-12-02-cat-yard-and-teal-design.md` (cat yard landing, Teal dusk)
**Mockup:** `docs/superpowers/mockups/home-scroll.html`. Each section has a note beside it explaining the choice.

## 1. Intent

The owner wants one page, not two. A visitor (usually a recruiter who came from the PDF résumé) should scroll down from the cat yard and see proof of what the owner can do, without the page repeating the résumé.

Positioning changes with it:

- The title is **Software Developer**.
- The owner is open to **software developer and AI developer** roles.
- Fintech is where the owner proved themselves, not their identity. Copy leads with building whole products, reliability and picking up new stacks.

Success means:

- `/` shows the unchanged cat yard first, then the sections below in one scroll.
- A reader can find the work, the projects, the stack and the contact from the section bar in one click.
- `/resume` no longer exists as a page; old links land on `/`.
- Lighthouse on `/` stays at the current bar (below).

## 2. Page outline

Top to bottom. Kickers are the small Block Town place names; headings are plain so a recruiter can scan them.

| # | Section | id | Kicker | Heading |
| --- | --- | --- | --- | --- |
| 0 | Hero (cat yard) | `top` | none | the name (h1) |
| 1 | Section bar | none | none | none |
| 2 | Things I've built | `work` | The workshop | Things I've built |
| 3 | Side projects | `projects` | The builds yard | Side projects |
| 4 | How I work + Now | `about` | The rooftop | How I work, and what I'm up to |
| 5 | Away from the keyboard | `beyond` | The darkroom | Away from the keyboard |
| 6 | Stack | `stack` | The toolbox | What I work with |
| 7 | Contact | `contact` | The post office | Let's talk |
| 8 | Footer | none | none | none |

A grass divider (the existing `GrassDivider`) sits between sections 2–7.

### 2.0 Hero

The cat yard, sky, clouds and motion are unchanged. The words change:

- "Hi, I'm" / name (h1) / role: **Software Developer**.
- Pitch paragraph: the headline, then the pitch, as one paragraph:
  "I turn ideas into products. Three years shipping web apps, mobile apps and the backends behind them, and now building with AI."
- A small badge under the pitch: a green dot and "Open to software and AI developer roles".
- Buttons, in order:
  - **See my work** (lantern), linking to `#work`. It replaces "Read the résumé".
  - Play as my cat: unchanged (coming soon while `features.play` is false; `PlayButton` when true).
  - Email / LinkedIn / GitHub buttons: unchanged.
- A small "Scroll for my work" cue with a bobbing arrow under the hero. Its bob is off with reduced motion.

The top site nav (`SiteNav`) links change from `/resume#…` to the on-page anchors: Projects → `#projects`, Work → `#work` (replacing "Experience"), Contact → `#contact`. The Photos link goes to `#beyond` and still shows only when there are photos.

### 2.1 Section bar

- Sits directly under the hero in the page flow and is `position: sticky` at the top, so it sticks once the reader scrolls to it. It is not shown over the hero.
- Left: the short name, linking to `#top`. Right: Work, Projects, About, Stack, Contact.
- The link for the section in view is underlined in lantern and has `aria-current="true"`. This needs a small client island (see §4); without JavaScript the links still work and nothing is underlined.
- Anchor targets are not hidden under the bar: `scroll-padding-top` on `html` matches the bar's height (the same approach `/resume` uses now).

### 2.2 Things I've built

A one-line lede: "Most of my work so far has been in fintech, where software has to be right every time. That habit comes with me to whatever I build next."

Four story cards, two columns on desktop, one on phones. Each card has a title, then **Problem / What I did / Result** as a definition list, then a stack line. No dates, companies or job titles.

| Title | Problem | What I did | Result | Stack line |
| --- | --- | --- | --- | --- |
| A card program, end to end | Launch a payment card with a web app, a mobile app and a backend, all at once. | Wrote the code for all three apps, and led 2–3 developers through the build. | TODO (owner) | React · React Native · Node.js |
| Jobs that retry instead of failing | Background jobs failed quietly and needed people to fix them by hand. | Rebuilt them with automatic retries, a place for failed jobs to wait, and safer scheduling. | TODO (owner) | Laravel · NestJS · queues |
| Dashboards that answer in under a second | The admin team needed live numbers from a busy database. | Built the dashboards and tuned the queries behind them. | Sub-second answers. TODO (owner): who used it and how often | Vue.js · ChartJS · Laravel · MySQL |
| Buying crypto with a card, safely | Users needed to pay by card to buy crypto, through a gateway that was secure and met the payment rules. | Owned the backend design for the purchase flow and connected it to the Nuvei payment API. | TODO (owner) | Laravel · Nuvei API · MySQL |

Owner correction recorded: the card program copy must say the owner **wrote the code**. It must not claim DevOps, deployment or infrastructure work.

**Retry belt.** The "Jobs that retry" card has a small CSS-only animation above its text: blocks ride a belt, one drops into a "retry" bin, turns red, pops back up and finishes. It is decorative (`aria-hidden`), runs only on that card, and is fully static with reduced motion (blocks resting on the belt).

### 2.3 Side projects

Three cards, three columns on desktop, one on phones: picture, title, two-line description, tool chips, links (Code, Live) when present.

1. **This website.** "A block-built town with a cat yard, drawn on the server so the page stays fast. A 3D version is on the way." Chips: Next.js, React Three Fiber, Rapier. Link: the repo.
2. **Home server.** "An old PC turned into a headless Linux server that runs game servers in Docker for my friends." Chips: Linux, Docker, Bash.
3. **Overwatch auto-editor** (replaces the Vue.js workshop app). A desktop app that turns the owner's Overwatch gameplay recordings into edited clips. Description, stack and GitHub link: TODO (owner).

The list will change as the owner finishes the AI-assisted projects they are building now. Adding or swapping a card is one entry in `content/projects.ts`.

Each project may have a UI screenshot. Without one, the card shows a shared block-scene placeholder drawn with the existing voxel renderer, so there is never a broken or empty image.

**Owner checklist, per side project** (also added to the README's "Before launch"):

- [ ] a screenshot of its UI
- [ ] an updated two-line description
- [ ] its GitHub link

### 2.4 How I work + Now

Two panels side by side on desktop, stacked on phones.

**How I work** (draft, owner to rewrite in their own voice; stays a TODO until then):

> I like owning a feature from the first sketch to the day it ships: the screen, the API and the database underneath. I plan for things going wrong, because they will.
>
> I've led small teams of two or three, mostly by reviewing code with them and writing down how we do things.
>
> I pick up new tools quickly. Most of my stacks I learned on the job, and right now I'm learning to build with AI.

**Now** is a short list with a date stamp ("Updated December 2026"):

| Label | Value |
| --- | --- |
| Building | "This town, and" + TODO (owner): an AI project |
| Learning | TODO (owner) |
| Based in | "Johor Bahru, Malaysia." + TODO (owner): remote / relocation preference |
| Looking for | "Software developer or AI developer roles" |

### 2.5 Away from the keyboard

- The first cat from `content/cats.ts` as the napping block model (the existing contact-cat nap), with its name and "Lives here too. She's the one you'll play as in the 3D town."
- Up to three photos from `content/media.ts` (kind `photo`) in print-style frames.
- One line on the owner's photography: TODO (owner).
- With no photos, the photo grid is not rendered and the cat card spans the row. The nav's Photos link (top nav) stays hidden as today.

### 2.6 What I work with

Twelve tools in three groups. No years, no gold "core" frames.

- **Front end and mobile:** React, React Native, TypeScript, Next.js, Vue.js
- **Back end and data:** Node.js, NestJS, Laravel, PostgreSQL, MySQL
- **Tools:** Docker, Linux

Each chip shows the skill's existing colour swatch from `content/skills.ts`. The other skills stay in the content file (the 3D town reads them) but are not shown here.

### 2.7 Let's talk

- Lede: "Hiring for a software or AI developer? Or just want to say hi to Lonnie? Email is the fastest way to reach me." The cat name comes from content.
- The email address as selectable text, still HTML-entity-encoded in the source (the existing `EmailLink` approach), plus a **Copy email** button. The button says "Copied" for about 1.5 s; if the clipboard is refused it selects the address and says "Press Ctrl+C". Without JavaScript, the button is not rendered and the address is a `mailto:` link.
- LinkedIn and GitHub buttons.
- A block mailbox beside it on desktop, hidden on phones. Decorative.
- No phone number or street address, as before.

### 2.8 Footer

"© 2026 Husny Musharraf" and a short line. The year comes from the build date.

## 3. Content changes

All copy lives in `content/`. The pages read from it.

- `profile.ts`
  - `role`: "Software Developer"
  - `headline`: "I turn ideas into products."
  - `pitch`: "Three years shipping web apps, mobile apps and the backends behind them, and now building with AI."
  - new `openTo`: "Open to software and AI developer roles"
  - `intro`: rewritten without the fintech-first framing (it feeds metadata and the 3D town)
  - new `howIWork: string[]` (paragraphs; TODO until the owner rewrites it)
  - new `photography?: string` (TODO until written)
- new `content/stories.ts`: `Story = { title; problem; did; result; stack: string[] }`, the four cards above, in order.
- new `content/now.ts`: `Now = { updated: string /* 'YYYY-MM' */; items: { label: string; value: string }[] }`.
- `projects.ts`: replace `vue-workshop` with `overwatch-editor`; add optional `image?: { src: string; width: number; height: number; alt: string }` to `Project`.
- `skills.ts`: add `featured?: true` to the twelve tools in §2.6. The home stack groups them: frontend + mobile → "Front end and mobile", backend + data → "Back end and data", tools → "Tools".
- `roles`, `education`, `achievements` stay in content (the 3D town and later Ask Lobo use them) but are no longer rendered on the web pages.
- The validator gains: every story has all fields non-empty; at most 12 featured skills; `now.updated` is `YYYY-MM`.

Every owner TODO is a real `TODO` string, so the existing release guard blocks a production build until each is filled in. In development they render as written.

## 4. Technical shape

- `/` stays a React Server Component. All sections render on the server.
- Two small client islands, nothing else:
  - `SectionSpy`: observes the section ids with `IntersectionObserver` and sets `aria-current` on the matching bar link.
  - `CopyEmail`: the copy button.
  - Together they must stay under 2 KB gzip of our own code. React itself already ships with the page.
- The retry belt, scroll cue and all other motion are CSS. Every keyframe is prefixed `home-`. Everything is off under `prefers-reduced-motion`.
- New components live in `components/home/`. Résumé components that the home page reuses (`GrassDivider`, the contact cat, `ProjectCard` if it fits) move there or are imported; résumé components no longer used anywhere are deleted with their tests.
- `/resume` becomes a permanent redirect to `/` (configured the way this Next.js version recommends; check `node_modules/next/dist/docs/` before choosing between `next.config` redirects and a page-level `permanentRedirect`). Fragment links like `/resume#contact` land at the top of `/`; that is acceptable.
- `sitemap.ts` drops `/resume`. Metadata for `/` uses the new pitch.
- `README.md`: routes, highlights ("two tiny client islands"), content table and "Before launch" updated.

## 5. Budgets and quality bar

- Lighthouse on `/`: desktop performance 100, mobile ≥ 95, CLS 0, accessibility 100.
- The hero markup budget from the cat-yard spec still applies to the hero alone.
- No horizontal scroll at 360 px.
- axe: no violations on `/`.
- Keyboard: every link and button is reachable and shows the lantern focus ring; the section bar works with Tab and Enter.
- Headings go h1 (name) → h2 (each section) → h3 (cards), with no skipped levels.
- The palette guard (`tests/unit/theme.test.ts`) passes: no old purples.

## 6. Out of scope

- **Ask Lobo**, a chat that answers questions about the owner and their projects using the owner's own LLM API. It is its own project with its own design page (model and provider, spend cap, rate limits, what it may say, behaviour when switched off). The home page ships without it and has no empty slot for it.
- The 3D town game (Yarn Trail, then Photo Quest). Its own design page.
- Music and sound.
- A printable résumé page.

## 7. Testing

- Unit (Vitest + RTL): each section renders its content from `content/`; hidden-when-empty rules (photos, project links, image placeholder); the hero's new copy and badge; `SiteNav` anchors; validator rules for stories, featured skills and `now`.
- Client islands: `SectionSpy` sets `aria-current` from observer entries; `CopyEmail` shows "Copied" and the fallback text.
- E2E (Playwright, desktop and mobile): scroll from the hero to each section via the bar; `/resume` redirects to `/`; the bar is sticky and doesn't cover headings; reduced motion stops the belt and cue; JavaScript off still shows every section and a `mailto:` link; 360 px has no horizontal scroll.
- Existing résumé tests are deleted or moved with the components they cover.
