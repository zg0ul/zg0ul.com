# Interactive portfolio research — 2026-11-17

Scope: research and proposal only; preserve the existing working changes, content, routes, CMS, and security. No redesign implementation or git mutations.

- [x] Audit repository-wide source/config/integration/content/asset inventory and critical paths; document depth/exclusions and distinguish historical checks.
- [x] Open live zg0ul.com and all 14 references at desktop/phone CSS widths; record available DOM/interactions and access limitations.
- [x] Complete visual reference verification. Done later in the session with headless Chrome via Playwright in the scratchpad: 14 refs + production + local Motion v2, desktop/phone frame sequences, targeted interactions. Contact sheets are in `docs/redesign-research/captures/`. Henry's world beyond START and Bruno's driving scene are still unseen.
- [x] Reconcile with the approved Motion v2: delta table at the top of `proposal.md` (keep/change/drop per element). The user decides.
- [x] Proof of concept `docs/redesign-research/poc/cutaway.html`: hero dimension line, index leader-line hover, three-beat cutaway (sticky on desktop, static on phone and under reduced motion). Rendered at 1440×900, iPhone 13 emulation and reduced motion: no console errors and no horizontal overflow at 390px.
- [x] Inspect the five supplementary resources and verify proposed animation technology against primary documentation.
- [x] Write three coherent concepts with example layouts, tokens, motion, technology, strengths, and weaknesses.
- [x] Recommend a direction and specify homepage/case-study architecture, accessibility, performance budgets, and phased delivery.
- [x] Review findings for evidence and implementation readiness; document results and remaining unknowns.

Research plan check-in: repository inventory first, live/reference interaction study second, proposal and review third. Implementation remains outside this task.

## Review

Artifacts: `docs/redesign-research/audit.md`, `references.md`, `proposal.md`, `concepts.html`, `browser-evidence.json`.

Recommendation: B, “From interface to system”; preserve the current Next/Supabase/admin infrastructure and existing identity. One bounded DOM-led story; scoped GSAP conditional; Lenis/WebGL deferred. No application implementation or git mutations performed. Existing four modified source files preserved.

Verification: 55 stored public browser/primary-document captures; required desktop/phone evidence entries present for all 14 references. JSON parses; all absolute local Markdown link targets exist; HTML parses with unique IDs and complete tab/panel targets; JavaScript syntax valid. Proposed primary text-token contrast pairs pass 4.5:1. Concept layouts rendered at 728px (A/B/C) and 390px (B), with no reported console messages. These are documentation/layout checks, not an application accessibility or performance certification; no app build/test run was needed for docs-only changes.

Review resolved: made sample-query interaction conditional on a curated/public-safe fixture, made homepage-only story placement explicit, and added a route/browser/input/fallback acceptance matrix. Shared-browser screenshots failed in the first pass; a later pass used headless Chrome and captured every reference (see the checklist above). Physical-device behavior and watched motion timing remain unverified. Production is older than the local Motion v2 code; investigate deployment separately. Research proposal is ready for review with this visual-verification limitation; full redesign remains unstarted.

---

# Redesign "Motion v2" + admin security

Branch: `redesign-motion-v2` (from `perf-and-palette-sweep`). Design source: Claude Design canvas, page "Motion v2"
(https://claude.ai/artifact/6f5CkWAzdv1mo27dzvBZaF): HomeV2, ProjectsV2, ProjectDetailV2, AboutV2, ResumeV2.
Order (user): redesign first, then security, then admin restyle. Commit per phase, no push.

## Principles
- Content SSR-visible without JS. Motion = enhancement (`html.js` gates hidden states), reduced-motion safe.
- Motion via CSS keyframes from the comps + 3 tiny client pieces (reveal observer, cursor, splash). No new animation deps.
- Letter-rise headings are server components (split at render, CSS-animated): zero JS.
- One accent (`#74c56b`) as a token; Bricolage Grotesque (display) + Geist + Geist Mono via next/font.
- Baseline to beat: home initial JS 430KB raw / 128KB gzip (last measured).

## Phase 0: Setup
- [x] Branch `redesign-motion-v2`; first commit = the pending perf/palette work (kept separate from redesign)
- [x] Baseline: `pnpm build`, home JS size, Lighthouse (mobile) on local prod build

## Phase 1: Foundation
- [x] Tokens in `globals.css` (ground/surfaces/text/accent/borders) + fonts via next/font; drop Roboto
- [x] Content data in `src/content/` (experience incl. Goldentik, awards, education, skills, community): one source for Home/About/Résumé
- [x] Primitives: `LetterRise` (server), `Reveal` observer (`.rv` -> `.in`), `Marquee` (CSS), `Button`, `Pill`, `BentoCard` (cursor spotlight), section header
- [x] Shell: new Navbar (glass pill on scroll, mobile menu), Footer, scroll progress bar, custom cursor (pointer:fine only)
- [x] Splash: `<zg0ul>` -> `<Z>` logo draw, once per session (pre-paint inline script skips it on repeat), skipped on reduced motion

## Phase 2: Home
- [x] Hero (name letter-rise, portrait + chips, halo/grid bg), tools marquee, selected work (featured projects from Supabase)
- [x] Experience list, "By the numbers" bento (real GitHub graph via existing `/api/github-contributions`), contact CTA + restyled contact form

## Phase 3: Projects
- [x] `/projects`: big title, category filters (re-animate grid), alternating card grid
- [x] `/projects/[slug]`: generic case-study template (breadcrumb, letter-rise title, meta row, parallax cover, restyled markdown prose, next-project card). Bespoke tag-chip section from the comp is not generic: skipped

## Phase 4: About + Résumé
- [x] `/about`: hero + portrait, "How I work", Awards podium rows (photos), education, community, toolbox
- [x] `/awards` -> 308 redirect to `/about#awards`
- [x] `/resume`: HTML résumé from `src/content` + PDF download + sticky download pill; drop react-pdf viewer (heavy)

## Phase 5: Cleanup + verify (done)
- [x] Removed 66 unreachable source files, 5 dead stylesheets, 33 unused deps (52+15 -> 22+12), unused fonts/images
- [x] Mobile pass (390px): nav menu, scroll-on-navigation, spacing, parallax, lists
- [x] Verify: build + types green; lint clean except middleware + secret script (phase 6) and 3 admin warnings (phase 7)
- [x] axe-core (WCAG 2.1 AA + best practice): 0 violations on all 5 pages, desktop + mobile
- [x] Core Web Vitals (local prod): LCP 48-236ms, CLS 0. Hero entrances are transform-only (opacity-0 elements are never LCP)
- [x] Reduced motion, keyboard order + focus rings, skip link, view transitions, no console errors

## Phase 6: Admin security (done; custom auth, no Supabase Auth)
- [x] Login = email + password (scrypt) + TOTP (RFC 6238, replay-protected); HMAC-signed 8h session in __Host- cookie (HttpOnly, Secure, SameSite=Strict); logout revokes all sessions server-side; sessions bound to password hash + secret
- [x] Login: generic errors, fixed minimum response time, rate limit 5/IP/15min + 30 global, same-origin only
- [x] checkAdminAuth / checkAdminAPIAuth rewritten (all 10 call sites unchanged); API guard rejects cross-site (Sec-Fetch-Site)
- [x] proxy.ts replaces middleware.ts (secret URL, static cookie, /dashboard handler removed); admin noindex + no-store
- [x] Uploads: magic-byte validation (JPEG/PNG/GIF/WebP), 8 MB cap, random names, no SVG, no error detail leaks
- [x] next.config: images only from Supabase host, no dangerouslyAllowSVG, CSP + HSTS + XFO + nosniff + Referrer/Permissions-Policy, no x-powered-by
- [x] Geo lookup moved server-side (browser no longer calls ipapi.co); /api/location now uses the visitor's IP
- [x] `pnpm admin:setup` (credentials) + `pnpm admin:check` (RFC test vector, hashing, sessions); deploy workflow/Dockerfile env updated
- [x] E2E: 29/29 checks pass (auth gates, bad creds, replay, cross-site, cookie flags, uploads, logout revocation, headers, CSP, rate limit)
- [x] User ran `pnpm admin:setup` and logged in locally. Still to confirm before deploy: 4 ADMIN_* GitHub secrets set, old ADMIN_SECRET_KEY / ADMIN_SESSION_TOKEN / ADMIN_PATH / NEXT_PUBLIC_DASHBOARD_SECRET deleted
- [x] Supabase locked down (2026-11-13): dropped all client policies except `projects` SELECT to anon. Removed: anon/public INSERT on analytics tables, SELECT-to-authenticated on analytics, ALL-to-authenticated on projects (anyone could sign up and edit/delete projects), INSERT/UPDATE-to-authenticated on storage, anon storage listing. Sign-ups disabled. Verified externally with the anon key.

## Phase 7: Admin restyle + richer case studies (done)
- [x] Legacy navy ramp remapped onto Motion v2 neutrals (one token change restyles all admin screens)
- [x] New admin shell (<Z> mark, Dashboard/Projects/Analytics, View site, Log out w/ server revocation); old Navbar/Logo deleted
- [x] BentoCard, page titles, buttons (no gradients) in the new style; old header offsets removed; 404 + error pages redesigned (error uses reset())
- [x] Case-study content blocks (```stats / steps / chips / callout / cards / gallery), captioned images, YouTube cards; plain markdown, nothing executed
- [x] One renderer (components/site/CaseStudy.tsx) for the public page AND the editor preview; editor "Insert block" palette + syntax help; @uiw/react-markdown-preview removed
- [x] Lint fully clean (0 errors, 0 warnings); admin security 29/29; axe clean; CLS 0

## Content to confirm (user, later; design comes first)
- [ ] Orange Summer Challenge: 2022 (photo banner) or Aug 2023 (`awards-data.ts`)?
- [ ] Maluk users: ~260 or ~286?
- [ ] Add Maluk to projects DB (screenshots allowed?)
- [x] Contact: keep the contact form (existing `/api/contact`) + mailto link

---
# Previous: Perf + Palette Sweep


Branch: `perf-and-palette-sweep`. Direction: evolve palette, perf first, verify locally.

## Findings (audit)
- **FCP 2.88s on prod** (TTFB 284ms, DOM interactive 503ms — server fine). Above-the-fold hero text (`SplitText`) renders `opacity:0` until motion JS hydrates + inView fires. Nothing meaningful paints early.
- **511KB JS across 26 scripts** on homepage; 899KB total transfer.
- **12 dead deps** (0 real imports): spline, ogl, 4 markdown-editor libs, styled-components, react-spring, swr, 2 hugeicons, tabler-icons.
- **Font bug**: `--font-primary: Inter` used by `body`, but Inter never loaded (only Roboto). Body text falls back to system sans.
- Two lockfiles (npm + pnpm). Deploy (Dockerfile) uses **pnpm**. npm lock is stale drift.
- Big empty vertical gaps mid-page (Experience/Approach) from scroll-gated opacity:0 content.

## Phase 1 — Perf (do first)
- [ ] Standardize on pnpm; delete stale `package-lock.json`
- [ ] Remove 12 dead deps
- [ ] Fix hero FCP: above-the-fold text visible in SSR, animate as enhancement on mount (not scroll-gated)
- [ ] Fix `--font-primary` so intended font actually loads
- [ ] Safe package updates (minor/patch: next, motion, tailwind, supabase types, etc.); hold majors
- [ ] Verify: `next build` + local measure FCP/JS before vs after; browser check no regressions

## Phase 2 — Palette evolution (after perf verified)
- [ ] Rework accent + neutral palette (keep dark theme, fresher/more distinctive)
- [ ] Tighten mid-page empty gaps / section rhythm
- [ ] Verify light-on-dark contrast (a11y)

## Review — Phase 1 (done, verified on local prod build)
- Removed 13 dead deps: spline, ogl, 4 md-editor libs, styled-components, react-spring, swr, 2 hugeicons, tabler-icons, @svgr/webpack. Deleted stale package-lock.json (deploy uses pnpm). Deleted dead split-text-motion.tsx.
- Hero above-the-fold now paints instantly: replaced JS-gated SplitText "Hey!" with CSS `animate-hero-in` (reduced-motion safe). SSR opacity:0 count 29→25.
- Font bug fixed: wired `roboto.variable` to <html>, `--font-primary: var(--font-roboto)`. Body now renders Roboto (was system sans).
- Package updates within-major: next 16.1→16.3.3, motion/framer 12.6→12.43, react 19.2.8, supabase-js 2.49→2.112, tailwind 4.1→4.3. Fixed supabase setAll type break.
- Home JS 512→492KB (27→24 scripts); total 733→678KB. Build green, no console errors.
- Remaining 25 SSR opacity:0 = below-fold scroll-reveal sections → phase 2 (section rhythm).

Optional further perf: defer always-on decorative client JS (StarsBackground canvas, ClickSpark, ShootingStars) to post-idle — trims main-thread on prod (the real FCP bottleneck).

## Phase 2 — Palette evolution + extra perf (done, verified)
- Base → truer near-black: `--color-background` #0d1321→#0a0b0f, `--color-dark-600` #0c111e→#070809. Cards (navy ramp) now separate with clear elevation.
- Green refined (less neon, more sophisticated): #86d562→#74c56b across ALL 29 hardcoded spots + token + hsla shadows, kept consistent sitewide.
- Deferred decorative JS: StarsBackground now dynamic (ssr:false) + mounts on requestIdleCallback (out of initial bundle, off the critical path).
- ClickSpark: fixed perpetual rAF — loop now runs only while sparks are alive (idle CPU ~0 instead of a frame every 16ms forever).
- Verified on local prod build: hero/bento/mobile all good, click-spark works, no console errors. Home initial JS 430KB raw / 128KB gzip.

## Not done (candidates for later)
- 25 below-fold sections still SSR at opacity:0 (scroll-reveal). Fine with JS; empty gaps on slow JS. Worth a no-JS-safe reveal pass.
- Green still hardcoded in ~29 spots — consider centralizing to `var(--color-neon)` so future recolor is one place.
- `images.remotePatterns` allows all hosts + `dangerouslyAllowSVG` — security smell, tighten to known hosts.
- Icon libs: both lucide-react and react-icons used — could consolidate.


## Goldentik experience update (2026-11-16)
Source: `goldentik-experience.md` (sections 2–3, public-safe). Decisions (user): Goldentik is full-stack web, RN was only a plan; copy-only scope; Maluk ended May 2026.
- [x] `profile.ts`: Goldentik row → Full-Stack Engineer, May 2026 — Now, 6 bullets condensed from section 2; Maluk → May 2025 — May 2026
- [x] Removed React Native / Expo from skills + marquee; hero pill + chip, About paragraph de-RN'd
- [x] Numbers bento: Maluk "~286 users" tile → Goldentik "227 feature PRs merged in 6 months"
- [x] know-me skill updated + doc copied to `references/goldentik-experience.md`; repackaged to ~/Documents/know-me.skill
### Review
- tsc + eslint clean; `pnpm build` green; served build: new strings present on / and /about, no "React Native"/"Expo"
- Playwright screenshots of the expanded Goldentik row and the tile at 390px and 1440px: no overflow, layout holds
- Open: `/resume` PDF still old (needs new PDF + `pnpm resume:render`); layout.tsx metadata still says "Flutter Developer"; not committed

## Background lab (2026-11-17, after user feedback)
User: degree irrelevant (callout motif dropped); wants animated backgrounds.
- [x] `docs/redesign-research/poc/backgrounds.html`: dot grid, flow field, dither shader, 3D `<Z>` mark (three.js r128 loaded lazily), behind the Motion v2 hero. Published privately at https://claude.ai/artifact/LcbSuAucz93R4SSHiKzxta
- [x] Checked in headless Chrome at 1440×900 with cursor and scroll, at iPhone 13 width, and with reduced motion (still frame): no console errors, no horizontal overflow at 390px
- [ ] User picks one (or a mix) -> Claude Design comp -> build into the site

## Homepage prototype "Motion v3" (2026-11-17)
User liked the dither; wants a full design with effects and animations, not only a background. Live page (Claude Design artboards can't run scroll scenes/WebGL/cursor/transitions). Tokens and motion come from `site.css`; facts only from `profile.ts` (no Maluk user count, no Orange Summer year).
Calls (user can veto): no splash (`<Z>` draws in the nav) · bento → numbers row with count-up · marquee dropped · halo → dither field · work cards → index with cursor-following preview.
- [x] Shell: dither background (calmer behind text, intensity per section), sticky glass nav (Motion v2), `<Z>` draw, scroll progress, custom cursor (dot+ring, link/view modes)
- [x] Hero: letter-rise name (Motion v2 keyframes), pill, lede, CTAs, portrait card with pointer tilt
- [x] Work index: Goldentik, Maluk, Searchable Images, SARAB, Trivioso. Hover = floating preview following the cursor; images "develop" from dither to clean (the one dither echo); Goldentik/Maluk preview = fact card and click opens their experience row; phone = inline thumbnails
- [x] Story: Searchable Images, 3 beats, sticky + scrubbed callouts, media fills the stage; static on phone and reduced motion
- [x] Experience: native `<details>` rows with animated height, real bullets
- [x] Numbers: 227 PRs / 169 endpoints / 54+ screens / 3× podiums, counting up
- [x] Contact: big headline, email + copy, links; dither strongest here
- [x] Project → case: View Transition morphs row title → case h1 and preview → cover; Back restores scroll; real link to the live case
- [x] Verify over local http: hover preview, case + back (scroll), reduced motion, 390px

### Review
- Published privately at https://claude.ai/artifact/MrYvj1ox9ZUvrFFcJNRVWD (`docs/redesign-research/poc/homepage.html` + `assets/`)
- Checked over local http in headless Chrome. Case open: hash set, scrollY 0, focus on the title. Back: view restored, scroll within 12px, one transition (removed the duplicate hashchange route). Maluk row opens its experience entry. Story scrubs through 3 beats. No console errors except a favicon 404 on the local server.
- 390px: no horizontal overflow, static story, inline thumbnails. Reduced motion: no cursor, no scene, still background.
- Not done: phone nav menu (links hidden under 640px), real case-study pages (case view is a summary that links to the live case), not tested on a physical device.

---

# Motion v3 build (branch `redesign-motion-v3`)

Source of truth: the approved prototype (https://claude.ai/artifact/MrYvj1ox9ZUvrFFcJNRVWD, `docs/redesign-research/poc/homepage.html`).
Rules: phone first (design the phone interaction before desktop); keep every route, the CMS, admin auth and cache invalidation; no hardcoded per-project sections; facts only from `profile.ts` and Supabase; reduced motion and no-JS keep all content; commit per phase, no push.

## Phase 0: Baseline
- [x] `pnpm build` + record home/projects/case initial JS (gzip) and Lighthouse mobile on local prod build
- [x] LAN dev server (`next dev -H 0.0.0.0`) so the user can test on their phone each phase

Baseline (local prod, Pixel 7 emulation, 4x CPU, median of 3): ~200 KB JS (encoded) per page, LCP ~0.45-0.53 s, CLS 0 (`docs/redesign-research/baseline-v2.json`).
Phone testing: `DEV_ORIGINS=<lan-ip> pnpm dev -H 0.0.0.0` then open http://<lan-ip>:3000.

## Phase 1: Shell (every page)
- [x] `DitherField` client island: fixed WebGL1 canvas, 1× pixel density, loaded after first paint, pauses when the tab is hidden; intensity read from `data-dither` on sections (no hardcoded selectors); reduced motion = one still frame; no WebGL = plain ground
- [x] Remove full-screen Splash (halo/chips/marquee move to Phase 2 with the hero); `<Z>` draws in the nav once per session
- [x] Phone menu: full-screen sheet, big letter-rise links, dither turned up behind; scroll lock, Escape, focus contained and returned
- [x] Cursor (fine pointer only): keep MotionRuntime's; refresh its mode on scroll and route change

## Phase 2: Home
- [x] Hero: LetterRise name, pill, lede, CTAs, portrait card (pointer tilt on desktop; phone layout designed and checked on device)
- [x] `WorkIndex` (shared with /projects): rows from Supabase (featured first) plus Goldentik/Maluk role rows that open their experience entry
  - desktop: cursor-following preview; image develops from dither to clean (canvas, same-origin `/_next/image` source)
  - phone: inline thumbnail per row; the row nearest the screen centre becomes active and its thumbnail develops; no hover dependency
  - title + image morph into the case page through the existing `ViewTransition` share
- [x] Experience rows restyled (keep current component and its keyboard behaviour)
- [x] Numbers: typographic count-up row replaces the bento (227 / 169 / 54+ / 3×)
- [x] Contact: big headline, email + copy, socials, and the existing contact form
- Notes: desktop preview is unnamed for view transitions (a named preview collided with the case cover); the title morphs instead. Phone thumbnails: eager (1px on desktop), decoded before the dissolve; luminance contrast-stretched so dark UI covers keep their structure when dithered. `.halo` is display:none until each page's markup is removed.

## Phase 3: Projects + case studies
- [x] `/projects`: same `WorkIndex` with the existing category filters; phone filters scroll horizontally
- [x] `/projects/[slug]`: crumb, morphing title, meta row, cover, CaseStudy body, next-project row
- [x] `annotate` block in `CaseStudy.tsx`: `image:` line + `x,y | note` lines; server-rendered figure with numbered pins and an ordered list (works without JS)
  - consecutive `annotate` blocks = one story; desktop (wide, tall, fine pointer, motion allowed) enhances to the sticky scrubbed scene; phone keeps figures, tapping a note highlights its pin
  - validation: coordinates 0–100, image must be a Supabase storage URL; bad lines are skipped, never break the page
- [x] Admin: "Annotated image" in BlockPalette + click-on-image note placement in the editor; preview uses the same renderer
- [ ] Author one real example (Searchable Images) through the admin, not in code. Paste-ready text in `docs/redesign-research/searchable-images-annotate.md` (needs the user: admin login is TOTP; rendering checked on a temporary local route, removed)

## Phase 4: About + Résumé
- [x] Restyle to the v3 language (letter-rise heads, dither intensity, award photos); keep content. About headline/bio rewritten around software (degree no longer the theme; user to confirm copy). GitHub graph moved here as a pixel grid. All halo/chip/bob/scroll-cue markup and CSS removed.

## Phase 5: Verify
- [x] build, types, lint; axe on all public pages (phone + desktop)
- [x] Mobile performance vs baseline (own Playwright script with CPU/network throttling, not Lighthouse); added initial JS budget ≤ 25 KB gzip; no long tasks while scrolling the index or story
- [ ] Real phone (user's device over LAN): menu, index activation, case open/back, story, form
- [x] Reduced motion (incl. toggling live), keyboard only, JS disabled, view transitions with Back/Forward, deep links
- [ ] Admin: annotate block preview = public render; project save/delete still invalidates caches

### Review (Phase 5, local production build)
- build, `tsc`, eslint clean; `pnpm annotate:check` ok.
- axe-core (WCAG 2.0-2.2 A/AA + best practice): 0 violations on /, /projects, a case page, /about, /resume, desktop and phone.
- vs baseline (Pixel 7 emulation, 4x CPU, median of 3; `docs/redesign-research/after-v3.json`): initial JS +5 to +13 KB per page (budget 25), LCP 0.46-0.52 s (unchanged within noise), CLS <= 0.001, scroll long tasks <= 33 ms.
- Keyboard: skip link, nav, CTAs, work rows in order; focusing a row shows its preview; Enter opens the case or the experience row.
- No JS: all rows, names, numbers (final values), hero text and thumbnails visible.
- Reduced motion toggled mid-visit: dither freezes and the custom cursor turns off (fixed in this phase).
- Home -> case: title morphs on the production build (desktop and phone); Back restores scroll; Forward works; /#xp-maluk deep link opens the row.
- Not verified: a physical phone (needs the user), admin editor click-to-place in a logged-in session (TOTP), the Searchable Images story with real saved content.

## Open questions (defaults in brackets)
- Goldentik/Maluk as rows in the home work list [yes, as in the prototype]
- Keep the contact form below the email [yes]
