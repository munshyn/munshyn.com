# Block Town — 3D Portfolio Website Design

**Date:** 2026-11-22
**Status:** Approved direction: **Block Town** (voxel). This replaces the earlier neon "Cat City" direction. The neon mockup is kept for reference only.
**Owner:** Husny Musharraf (software engineer)
**Mockups:** `docs/superpowers/mockups/block-town.html` (current). `docs/superpowers/mockups/neon-cat-city-superseded.html` (superseded neon version).

---

## 1. Intent: what this is and why

A personal portfolio website where the visitor plays as **Husny's own cat exploring a small block-built town at dusk**. The premise comes from the game *Stray*: a cat wandering a city and discovering things. The look is **voxel / block-built** with **retro pixel type** and **chunky bevelled UI**. Every shop, tower, poster and sign in the town is **information about Husny**: engineering experience, tech stack, projects, photography and videography, and a love of cats.

**Why:** to stand out to hiring managers and engineers so they are **impressed and contact Husny to hire them as a software engineer or AI engineer**. The site is itself the strongest portfolio piece: a polished, fast real-time 3D web app built in React proves the skills it advertises.

**Who it's for (priority order):**
1. Engineering hiring managers and tech leads: want proof of skill and taste, will explore for a minute or two.
2. Recruiters: have 30 seconds, want stack, experience, contact, résumé.
3. Fellow engineers and anyone curious: will play.

**Success looks like:** visitors reach a contact action (email, LinkedIn, résumé download). Secondary: time exploring, number of districts visited.

## 2. Goals, non-goals, anti-goals

**Goals**
- A playable 3D block town: the cat moves with **WASD / arrow keys** on desktop and an **on-screen stick** on mobile.
- Every key fact is discoverable in the town *and* available instantly in a plain **Résumé view**.
- Contact is reachable from anywhere in one click or tap.
- Runs smoothly on a mid-range phone and looks great on desktop.
- Content is data-driven, so new items (especially **AI projects, to be added later**) are added by editing content files, not 3D code.

**Non-goals (v1)**
- Multiplayer, saved progress across visits, a CMS, blog, i18n.
- Combat, enemies, fail states, cutscenes, block placing or mining.
- Crypto/fintech branding. Husny is open to any industry; crypto finance appears as *experience*, not as the brand.

**Anti-goals (failure even if it "works")**
- A recruiter can't find stack, experience or contact within ~10 seconds.
- Long blank loading screen, janky frame rate, phones overheating or crashing.
- **Looking like a copy of an existing game.** The voxel look is a genre, not a licence to copy:
  - **Minecraft:** no logo, fonts, mobs/creatures, item or block textures, sounds, or exact inventory/HUD layouts.
  - **Stray:** no characters, robots, art, levels, music or UI.
  
  Our own palette, block designs, type and UI.
- Gimmick over substance: frustrating controls, or information hidden behind puzzles.

## 3. Constraints

- **Originality:** all geometry, textures, audio and fonts are original, CC0, or OFL/permissively licensed. Credits are listed in the Résumé view footer.
- **Performance budgets:**
  - First meaningful paint of landing and Résumé view < 1.5 s on 4G; they **never** wait for 3D.
  - 3D world payload ≤ ~3 MB compressed for first playable (the town is generated in code, so there are few model files).
  - Target 60 fps desktop, ≥ 30 fps on a mid-range phone (e.g. Pixel 6a / iPhone 12).
- **Accessibility:** the Résumé view is fully keyboard and screen-reader usable. 3D panels are HTML overlays (selectable text, focusable). `prefers-reduced-motion` turns off prompt bobbing, toast slide-ins, camera easing and lantern flicker. If WebGL is unavailable, the Résumé view is shown automatically. Pixel fonts are used at ≥ 14px only, with body text in the more readable IBM Plex Mono.
- **SEO / sharing:** landing and Résumé view are server-rendered HTML with Open Graph image and metadata.

## 4. Approaches considered

| | Approach | Trade-offs | Verdict |
|---|---|---|---|
| **A** | **Next.js + React Three Fiber + Rapier physics** | World is React components; physics gives real jumping/climbing; Next serves SSR pages for recruiters and SEO. Slightly heavier than raw three.js. | **Chosen.** The site doubles as proof of React skill; best mix of 3D and an accessible fallback. |
| B | Vite + plain three.js | Smallest bundle, full control. More hand-written plumbing; SSR and SEO harder; shows less React. | Rejected. |
| C | Game engine (Babylon.js / PlayCanvas) | Best graphics tooling. Heaviest; hides web skills behind an engine. | Rejected. |

Husny picked **A**. The existing repo boilerplate is discarded.

**Visual direction.** Two were mocked up. Husny picked **Block Town** on 2026-11-22:
- **Neon Cat City:** rainy neon, low-poly, over-the-shoulder camera.
- **Block Town:** voxel town at dusk, pixel type, boxy UI, angled top-down camera.

## 5. Experience overview

### 5.1 Entry flow

```
 Landing (SSR, instant)                           Block Town (lazy loaded)
┌───────────────────────────────────────────┐   ┌──────────────────────────────┐
│ husny.dev            Projects … [Contact] │   │ [HUD]                        │
│                                           │   │ cat hops down from the       │
│ Hi, I'm                                   │   │ rooftop, camera eases in,    │
│ Husny Musharraf          ▟ H U S N Y ▙ 🐈  │──►│ controls card appears        │
│ pitch line                (blocks, SVG)   │   └──────────────────────────────┘
│ [Play as my cat ▮▮▮▯] [Read the résumé]   │
└───────────────────────────────────────────┘
```

- The landing renders instantly (server-side). The hero art was **the name HUSNY built from blocks with the cat sitting at the end** (replaced on 2026-12-02 by the cat yard scene, see `2026-12-02-cat-yard-and-teal-design.md`), drawn as a **server-generated isometric SVG** (no WebGL, no client JS).
- The 3D bundle starts downloading in the background. **Play as my cat** shows a block progress bar and becomes active when the first playable chunk is ready.
- The landing already states name, role, pitch, top stack and contact, so a recruiter who never presses Play still succeeds.
- Unsupported WebGL or a very low-end device: the Play button is replaced by a note and the Résumé view is the main experience.

### 5.2 Two modes, one content source

- **Play mode** (`/play`): the 3D block town.
- **Résumé view** (`/resume`): a conventional one-page portfolio in the same blocky style (§8).
- Both read from the same typed content files (§9), so they never drift apart.

## 6. The town

### 6.1 Layout: a compact town, ~2–3 minutes to see everything

One continuous small map (no level loads). Each district owns one topic and has its **own ground block type**, so the visitor can tell where they are by what's under the cat. Paths loop back to the central Plaza.

```
   ┌───────────────────────────────────────────────┐
   │  [The Lab]       [Signal Tower]   [Darkroom]  │
   │      │                 │               │      │
   │      └──────┬──────────┴───────┬───────┘      │
   │ [Builds]────┤    [ Plaza ]     ├────[Cat Café]│
   │ [Exchange]──┘        │         └──────        │
   │                [Market Street]                │
   │                      │                        │
   │                 [Rooftop] (spawn)             │
   └───────────────────────────────────────────────┘
```

| District | Topic | How information appears |
|---|---|---|
| **Rooftop** (spawn) | Intro | Name HUSNY in big blocks; a cardboard box; lantern posts; crates that teach the first jump down to the street. |
| **Market Street** | Tech stack | One **shop per tool** with a glowing block sign band. The core four (React, React Native, Laravel, NestJS) are the biggest shops. Reading a sign shows years of use, what was built with it, and related tools. |
| **The Exchange** | Work experience | An office block, **one floor per role**, with a scrolling LED block ticker of highlights. Also a **trophy wall** for education (both CGPAs). |
| **Builds Yard** | Projects | Each project is a **walk-around build**: a server rack with blinking lights (home server), a classroom with a blackboard (Vue workshop app), and a tiny block model of the town itself (this website). Reading one opens the project panel. |
| **The Lab** | AI work | Closed lab with a "Opens soon" sign and blinking terminals. When AI projects exist in content, each becomes a terminal and the door opens. |
| **Darkroom** | Photography & video | Red-lit room with **photos pegged on lines** and a **projector** for the showreel. A photo opens the gallery viewer. |
| **Cat Café** | About + cats | Warm café with sleeping **NPC cats**, a chalkboard bio, and the cats as named block models (see §7). |
| **Signal Tower** | Contact | The tallest climb. A mailbox and antenna at the top open the Contact panel. Contact is also always in the HUD; the tower is a reward, not a gate. |
| **Plaza** (hub) | Navigation | A fountain and a signpost pointing to every district. |

### 6.2 Interactions

- **Proximity prompt:** near an info point, a small bevelled tag appears ("**E** Read the NestJS sign"; on mobile a **Read sign** button). Interacting opens an **HTML sign panel** (not 3D text): readable, selectable, scrollable, closed with Esc, ✕, or a tap outside. Input pauses while a panel is open; rendering continues.
- **3D signs carry headlines only;** panels hold the detail.
- **Hotbar (replaces a checklist):** 8 slots at the bottom, one per district. The current district is highlighted; visited ones get a tick. Clicking or tapping a visited slot **fast-travels** there (fade). The district name shows above the hotbar on entering.
- **"New place found" toast** on first entering a district, with a count ("3 of 8"). Finding all 8 shows "You've seen the whole town. Say hi?" linking to Contact.
- **Cat flavour (cheap, high delight):**
  - **Meow** (M): the bell jingles, nearby NPC cats look up.
  - **Knock things off ledges:** a few physics props (cups, flower pots).
  - **Sit / nap:** idle ~10 s → sits; ~30 s → curls up asleep.
  - A **cardboard box** to sit in, hidden somewhere.

### 6.3 Camera and controls

**Camera:** an **angled top-down follow camera** (orthographic or narrow-FOV perspective, ~35–45° down, fixed yaw). It follows the cat with gentle easing. **Blocks between the camera and the cat fade out** (cutaway) so the cat is never hidden. Movement is relative to the screen: W is up-screen. No camera rotation in v1 (the fixed yaw keeps mobile one-thumb control simple).

**Mobile is one-thumb only (owner decision, 2026-11-23).** Nothing ever needs two fingers at once: there is no separate jump button to hold while steering and no camera gesture. One finger does everything:

| Action | Desktop | Mobile (one thumb) |
|---|---|---|
| Move | WASD / arrow keys | **Drag anywhere** on the world: a floating square stick appears where the thumb lands and the cat walks that way; lift to stop. **Or tap** a spot on the ground: the cat walks there in a straight line (stops at obstacles) |
| Sprint | Shift (hold) | Drag past the stick's edge |
| Jump | Space (optional) | **Automatic**: walking into a 1-block step or a marked jump ledge makes the cat hop up |
| Read sign | E / Enter | Tap the floating **Read** prompt (or the sign itself) |
| Meow | M | Tap the cat |
| Close panel | Esc | ✕ / tap outside / swipe the sheet down |
| Résumé view | R | HUD button |
| Fast travel | Click a visited hotbar slot | Tap a visited hotbar slot |

- **Auto-hop** applies on desktop too, so every intended climb works without Space; Space is a convenience. Every intended climb is a 1-block step or a single hop. Falling off the map respawns at the nearest district.
- Touch gestures: a touch that moves < 10px and lasts < 250ms is a **tap**; anything else is a **drag**. Taps on HUD elements never move the cat.
- First visit: a dismissible **controls card** (keycaps on desktop; "Drag to walk · tap to go there · tap signs to read" on touch).

### 6.4 HUD (see mockup screen 2)

```
┌──────────────────────────────────────────────────────────────┐
│ ┌Husny──────────────┐                    [Résumé R] [Contact]│
│ │Software engineer… │                                        │
│ └───────────────────┘                     ┌ sign panel ─────┐│
│ ┌New place found────┐   ┌E Read the     ┐ │ NestJS          ││
│ │3 Market Street 3/8│   └ NestJS sign   ┘ │ [N₃] 3 years    ││
│ └───────────────────┘                     │ ▪ bullets       ││
│                          Market Street    └─────────────────┘│
│ ┌W A S D walk ┐   [R✓][P✓][M✓][E][B][D][C][T]                │
└──────────────────────────────────────────────────────────────┘
```

- Mobile: the nameplate shrinks to a **"3 / 8"** chip; the hotbar becomes a tap-to-open grid; panels become **bottom sheets**. There are **no on-screen action buttons** (no Jump/Meow/Read block buttons as in mockup screen 3): the floating stick, tap-to-walk, the floating Read prompt and tapping the cat replace them, so the whole game is playable with one thumb.
- ⚙ Settings: sound, music volume, graphics quality (Auto / Low / High), reduced motion, show controls.

## 7. Art & audio direction (original)

- **Mood:** a cosy block town at **dusk**. The sky runs lilac to peach, lanterns glow warm yellow, and windows are lit. Calm, not grim. No rain.
- **Style:** **voxels**. Every object is made of cubes. One world block = 1 unit. The cat and small props use **half-size voxels** (0.5 units) so they have detail. Flat-shaded faces with three light levels (top brightest, sides darker), and slight per-block colour noise (±8%) so surfaces feel hand-placed. No photographic textures.
- **Palette (named tokens):** superseded by the Teal dusk palette in `2026-12-02-cat-yard-and-teal-design.md`; the table below is the original purple-dusk set.

| Token | Hex | Use |
|---|---|---|
| ink | `#1B1424` | outlines, deepest shadow, page background |
| plum | `#2E2340` | UI panels |
| plum-hi / plum-lo | `#4A3A63` / `#170F22` | panel bevel highlight / shadow |
| cream | `#F3E9D2` | primary text |
| dim | `#B9AFC9` | secondary text |
| lantern | `#FFD34E` (low `#C98A1E`) | primary actions, lights |
| brick | `#B5523B` | buildings, accents |
| moss | `#6E9A3E` | ground, "done" ticks |
| sky-top / sky-bottom | `#5B4C9E` / `#F2A98A` | dusk gradient |
| silver | `#B8BEC2` | the cat |

  District ground/sign colours are listed in mockup screen 4 (Market `#E8475F`, Exchange `#3FB8C9`, Builds `#B5523B`, Darkroom `#7A2A2A`, Café `#E0B040`, Lab `#4E8E8E`, Tower `#3C2F63`, Rooftop `#C9A36A`).
- **Typography:**
  - **Jersey 15** for display (headings, names, numbers, buttons).
  - **IBM Plex Mono** (400/500/600) for body and UI text.
  
  Both are Google Fonts / OFL. Sentence case everywhere. No all-caps labels.
- **UI components:** every panel and button is a **bevelled block**: 4px "UI pixel" grid, an inset highlight top-left, an inset shadow bottom-right, a 4px ink outline, and **notched corners** (clip-path). Primary buttons are lantern yellow; secondary are stone grey `#6F6A7E`. Keys show as cream **keycaps**. Item cells (skills, hotbar) are recessed slots, and a **number in the corner = years of use**.
- **Signage language:** signs use real words and dev in-jokes (`<React/>`, `$ nest new`, `artisan serve`) on glowing block bands.
- **The cat:** **Husny's own cat**, from reference photos provided 2026-11-22. It is built in code from half-size voxels:
  - **Look:** silver classic tabby (base `#B8BEC2`, light `#CDD2D5`, stripes `#4B4F57`, pale muzzle `#E4E6E3`), with a Scottish Fold look.
  - **Head:** round, with **small ears folded forward** (low, flat blocks) and **amber eyes** (`#E8A53A`, slight glow).
  - **Body:** a chunky body with stripes along the back, and a banded tail with a dark tip.
  - **Collar:** black, with a **silver bell** that jingles when walking and meowing.
  - **Rig:** part-based (body, head, 4 legs, 3 tail segments), animated procedurally: idle breathe, walk/run leg cycle, jump squash, sit, sleep curl, meow head-tilt.
  - **Café:** the cats are shown as block models, one entry per cat in `content/cats.ts`, each with a name (the first cat is Lonnie Lorem). No real photos.
- **Audio (optional, off until first interaction, HUD toggle):** evening ambience, soft chiptune loop, paw steps, bell jingle, meows, UI blips. CC0 only.
- **Post-processing (High quality only):** bloom on lanterns and sign bands, slight vignette. Low: none.

## 8. Résumé view (`/resume`)

One scrolling page, server-rendered, in the Block Town style (mockup screen 5):

1. **Hero:** headline (proposed: "I build payment systems that don't drop a cent."), a short intro, buttons *Email me*, *LinkedIn*, *Play as my cat*. Beside it: a block portrait of the cat (server-rendered SVG).
2. **Quest log** (experience): one bevelled card per role, newest first, with dates and impact bullets.
3. **Inventory** (skills): a grid of item slots. Each has a coloured block icon, name, and a corner number = years of use. The core four have gold frames. A one-line key explains both.
4. **Things I've built** (projects): cards with a small block illustration, summary, tags and links.
5. **AI:** shown only when AI content exists; otherwise one line in the hero intro ("Now moving into AI engineering").
6. **Achievements:** unlocked-achievement cards for CGPA 3.97 (UTM), CGPA 4.0 (UM Foundation), and team lead of 3.
7. **Photography & video:** a block-framed grid plus an embedded showreel. Shown only when media exists.
8. **Cats:** each cat shown as a block model in a bevelled card, named, one entry per cat in `content/cats.ts` (first cat: Lonnie Lorem). The heading reads "My cat" for one cat and "My cats" for several.
9. **Contact:** "Hiring? Say hi." with Email, LinkedIn, GitHub and Résumé PDF.
10. **Footer:** asset credits, "Built with Next.js and React Three Fiber", and a link to the public source repo.

## 9. Technical design

### 9.1 Stack

- **Next.js** (installed 16.2.7, App Router) + **TypeScript** + **React 19**. Read `node_modules/next/dist/docs/` before writing Next code (AGENTS.md).
- **@react-three/fiber**, **@react-three/drei** (`KeyboardControls`, `PerformanceMonitor`, `Html`, `OrthographicCamera`), **@react-three/rapier** (kinematic character controller, colliders), **@react-three/postprocessing** (bloom, High only).
- **zustand** for game/UI state.
- **Tailwind CSS v4** for overlay UI and pages.
- **Voxel rendering:** the town is generated in code from block lists. Static blocks are merged per district into one `InstancedMesh` per block type (or a greedy-meshed `BufferGeometry`), giving very few draw calls. Collision uses merged box colliders per building and ground slab, not per block.
- **Shared isometric SVG renderer** (`lib/voxel/iso-svg.ts`): a pure function that turns a voxel list into an SVG string. It's used server-side for the landing hero, the Résumé view cat portrait and project thumbnails, so the 2D pages match the 3D look with zero WebGL.
- On-screen stick: small custom component (pointer events).
- Hosting: **Vercel**. Analytics: **Umami** (free, custom events).

### 9.2 Architecture

```
app/
  page.tsx              → Landing (SSR)
  resume/page.tsx       → Résumé view (SSR)
  play/page.tsx         → client-only dynamic import of <Game/>   (Phase 2)
  layout.tsx, opengraph-image.tsx, icon.svg, robots.ts, sitemap.ts
content/                → single source of truth, typed (see Phase 1 plan)
lib/voxel/              → voxel types, models (cat, name letters, props), iso-svg renderer
components/ui|landing|resume|contact
world/                  → Game, CameraRig, Cat (rig + controller), districts/, props/, InteractionZone (Phase 2+)
store/                  → zustand stores (Phase 2+)
```

- **Shared voxel models:** the cat, the HUSNY letters and small props are defined once in `lib/voxel/models/*` as data (`Voxel[]`). The SVG renderer (2D pages) and the 3D world both consume them, so the cat looks the same everywhere.
- **Content to world:** each district reads its content array and fills predefined **slots** (Market Street shop plots, Builds Yard plots, Exchange floors, Lab terminals). Adding an item fills the next slot; overflowing is a build-time warning. Adding AI projects later is a content-only change.
- **Loading:** `/play` is client-only. The core (Rooftop, Market Street, Plaza, cat) loads first; other districts stream in. Photo textures and the projector loop load when the cat gets near.
- **Quality tiers:** auto-detected Low / High, and `PerformanceMonitor` can drop the tier at runtime.
  - **Low:** no shadows, no bloom, DPR ≤ 1.5, fewer animated NPC cats.
  - **High:** soft directional shadow and bloom.
- **State:** `useGame`: `nearbyItem`, `openPanel`, `visited`, `settings`, `quality`. Settings go in `localStorage` (try/catch); visited is per session.

### 9.3 Contact

v1: `mailto:` link (entity-encoded), LinkedIn, GitHub, résumé PDF download. No contact form in v1.

### 9.4 Decisions made during review (designer's calls, flag if wrong)

- **Repo:** keep the installed Next.js 16.2.7 / React 19 / Tailwind 4 in this repo; delete create-next-app boilerplate; keep git history.
- **Public repo:** only original, CC0 or OFL assets are committed.
- **Video:** the showreel and project videos are embedded from YouTube or Vimeo. The in-world projector plays a short muted self-hosted loop (≤ ~3 MB), loaded lazily.
- **3D art (free, Husny's decision):** with the voxel direction, **no external 3D models are needed**. The town, props and cat are generated in code from block data. Fonts are OFL from Google Fonts; sounds are CC0.
- **Analytics:** Umami Cloud free tier. Events: `play-start`, `district-enter`, `panel-open`, `contact-email`, `contact-linkedin`, `contact-github`, `resume-download`, `resume-view-open`. No cookie banner needed.
- **Routes:** `/resume` (Résumé view) and `/play` (town) replace the earlier `/quick` and Explore-on-`/` idea. They're clearer for recruiters and keep the landing light.
- **Camera:** angled top-down follow with cutaway (approved with the Block Town direction).

### 9.5 Quality checks

- Type-check + lint in CI.
- Unit tests (Vitest) for content validation, the iso SVG renderer and components; Playwright for pages; axe for accessibility.
- Phase 2+: Playwright smoke test that `/play` renders a canvas and the cat moves on keypress; mobile viewport shows the stick.
- Manual perf pass on a real mid-range phone against §3.
- Lighthouse on `/` and `/resume`: Performance ≥ 90, Accessibility ≥ 95.

## 10. Content

### 10.1 Content provided (from résumé, 2026-11-22)

- **Name:** Husny Musharraf. **Location shown:** Johor Bahru, Malaysia (city level only).
- **Summary:** Full-stack software developer, 3 years in fintech and crypto products; builds and scales financial systems; end-to-end delivery across frontend and backend; focus on reliability, automation and performance; has led small Agile teams.
- **Positioning:** "Software engineer, AI engineer" (AI placeholder until projects exist). Open to any industry.
- **Experience** (Clarity Techworks):
  - **Software Developer**, Jan 2025 – May 2026:
    - led and mentored 2–3 devs (planning, code review, standards)
    - architected and delivered an end-to-end **crypto card program** (web, mobile, backend: Node.js, React, React Native)
    - partnered with QA to cut production defects
    - re-engineered transaction processing and background jobs with **automated retries, dead-letter queues, resilient scheduling**
    - automated card-issuance workflows
    - designed **fiat deposits, fiat-to-crypto swaps and card top-ups** with reliable ledger sync and atomic transactions
  - **Junior Software Developer**, Sep 2023 – Dec 2024:
    - full-stack features and APIs with **Vue.js and Laravel**
    - led planning and code review for 1–2 devs
    - owned backend architecture for **crypto purchase flows** with the **Nuvei** payment API
    - architected a **crypto staking** feature (dynamic yield, lock-ups, automated rewards)
    - built **high-throughput admin dashboards** (Vue.js + ChartJS + Laravel) with sub-second queries
- **Projects:**
  - **Home server** (2025): legacy hardware into a headless Linux server running Dockerised modded game servers; DuckDNS + Bash for dynamic DNS; SSH hardening, firewall/port forwarding, performance tuning.
  - **Vue.js workshop app** (2024): open-source teaching SPA used live in a student workshop (URL to be supplied).
  - **This website:** Next.js + React Three Fiber + Rapier; public repo.
- **Education:** BSc Computer Science, Universiti Teknologi Malaysia (2019–2023), **CGPA 3.97**; Foundation in Physical Science, Universiti Malaya (2018–2019), **CGPA 4.0**.
- **Skills:**
  - Core four: **React, React Native, Laravel, NestJS**.
  - Also: TypeScript, JavaScript, PHP, Node.js, Vue.js, Next.js, ChartJS, SQL, MySQL, PostgreSQL, NoSQL, HTML/CSS, Docker, Git, Linux, Jira/Confluence/Bitbucket.
  - **Years of use** beyond the core four are the designer's estimates in the mockup and **must be confirmed by Husny**.
- **Languages:** English, Malay.
- **Contact:** email and LinkedIn (`linkedin.com/in/husny-musharraf`).

**Privacy call (designer's, flag if wrong):**
- No phone number or street address; city only.
- Email is entity-encoded against scrapers.
- The linked résumé PDF is a web version without phone and address.

### 10.2 Still needed

- GitHub URL and this site's repo URL.
- The Vue app's link.
- The web-safe résumé PDF.
- Confirmed skill years.
- Confirmation of the headline and pitch line.
- Photos and showreel (Phase 3).

Placeholders are marked `TODO` in `content/` and never ship to production (§11).

## 11. Release phases (no deadline; phased launch approved)

Each phase deploys on its own. **Placeholder content never goes live.**

1. **Phase 1: Landing + Résumé view.**
   - Content model, shared voxel models and the iso SVG renderer.
   - Landing with the block-name hero.
   - Résumé view, contact, analytics, OG image.
   - Useful to recruiters by itself. The Play button is hidden.
2. **Phase 2: The town, core. Done.**
   - Cat rig and controller, camera with cutaway, keyboard and stick input, HUD (nameplate, hotbar, prompt, sign panels, toast), quality tiers.
   - Districts: Rooftop, Market Street, Plaza, Builds Yard, Signal Tower.
   - `/play` goes live. Districts not built yet show as locked hotbar slots.
   - Layout changes made during the build (the diagram in §6.1 is the full-town target; these are what shipped):
     - The town is 48x46 blocks.
     - Market Street has 4 large shops (the core four) and 18 small slots, with 2-wide aisles.
     - Builds Yard props are 1:1 on plinths.
     - Camera: distance 34, fov 30, pitch 40 degrees, fixed yaw.
     - Cat visual scale 0.45, drawn as an x-ray silhouette when blocks hide her.
     - No shadows on touch devices.
   - The landing Play button is the one client island on `/`: a plain link that warms the game chunk when idle and shows the block progress bar. `/resume` keeps a plain link.
3. **Phase 3: Full town.**
   - Districts: The Exchange, Darkroom, Cat Café, The Lab.
   - NPC cats, audio, easter eggs, final art and perf pass.

## 12. Left to the builder

- Exact district geometry, slot counts, camera angle and easing, jump height, speeds.
- InstancedMesh vs greedy meshing for static blocks, as long as draw calls stay low and the budgets in §3 hold.
- Whether to add 90° camera rotation in v1.
- Specific sounds (CC0).
- Build order inside each phase.
