# zg0ul.com — repository and live-site audit

Research date: 17 November 2026. Scope: redesign planning, with no application changes, dependency installs, deployment, or git mutations.

## Read this distinction first

**The workspace and production site are different generations.** Browser DOM inspection of [zg0ul.com](https://zg0ul.com/) returned the old “Hey!” hero, an Inter declaration, the typing/GitHub bento, Maluk as May 2025–Present, and two canvases. The workspace has Motion v2, Bricolage/Geist, Goldentik as the current role, a new shell, richer case-study blocks, and custom admin authentication. Do not rebuild features already present locally to match an outdated production audit. The deployment mechanism exists; the reason production lags was not investigated.

Screenshots were added later the same day with headless Chrome, after the shared browser failed to produce frames. They cover production desktop and phone ([sheet](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheet-zg0ul-d.jpg)) and the local Motion v2 dev build: splash, home, projects, case study, about, and phone ([home](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-home.jpg), [splash](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-splash.jpg), [pages](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-pages.jpg)). They confirm the generation gap: production shows the old "Hey!" hero with glowing-bordered pills and icon dock, while local shows Motion v2. No Lighthouse, axe, physical-device or production-build results are claimed, and dev-mode captures carry no performance meaning.

## Architecture and integrations

| Area | Current implementation | Preserve / implication |
|---|---|---|
| Framework | Next.js App Router; package manifest ranges Next `^16.3.3`, React/DOM `^19.2.8`; TypeScript strict | Keep App Router, server content, and small client islands. No platform migration. |
| Public routes | `/`, `/projects`, `/projects/[slug]`, `/about`, `/resume`; `(site)` route group | Retain every existing slug and path. `/awards` is already a permanent redirect to `/about#awards`. |
| Shell | Root fonts, metadata, analytics, toast/top loader; public SiteNav/Footer/Splash/MotionRuntime | Evolve these components rather than creating a second site shell. |
| Project CMS | Supabase `projects`, technologies, storage, admin editor/uploads; project body is Markdown | Retain CRUD/editor/media and authoring workflow. No reason to introduce another CMS. |
| Caching | Public anonymous Supabase client tags fetches `projects`, revalidates after 300s; public pages use ISR | Admin create/update/delete invalidate the data tag and page layout. Preserve both invalidation layers. |
| Static content | `src/content/profile.ts`: roles, awards, education, community, skills, contact; résumé image manifest separate | Keep one source for shared biography/role facts; eliminate duplication when adding HTML résumé. |
| Case studies | Server Markdown renderer with GFM plus `stats`, `steps`, `chips`, `callout`, `cards`, `gallery`, captions and linked YouTube preview cards | Public renderer and admin preview already match. Extend a small block only when a real case needs it; keep older Markdown valid. |
| Contact | Existing client form → `/api/contact` → Resend notification | Keep form and mailto alternative. Do not send test messages to validate a visual redesign. |
| Analytics | Custom visitor/session/page/project/event ingestion, location lookup and admin charts; GitHub contributions endpoint | Preserve useful instrumentation, but distinguish real measurements from estimates (below). Keep Recharts in admin. |
| Security | scrypt password/TOTP, signed session cookie, proxy plus per-page/API guards, origin checks; uploads validate magic bytes and cap at 8MB | Keep the security boundary intact. A new visual feature must fit the existing CSP. |
| Hosting | Standalone Next output, Node 22 Docker image, GHCR/VPS deployment workflow on `deploy` branch | Keep deployment architecture. Its health checks are not performance validation or a rollback strategy. |

Evidence: [package manifest](/Volumes/Dev/Coding/SWE/Projects/portfolio/package.json), [public composition](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/(site)/page.tsx:10), [shell](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/(site)/layout.tsx:6), [project cache](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/lib/projects.ts:26), [write invalidation](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/api/projects/[id]/route.ts:86), [configuration/CSP](/Volumes/Dev/Coding/SWE/Projects/portfolio/next.config.ts:9).

There is no checked-in database migration/schema directory. Supabase types describe part of the contract, but runtime policies/schema were not independently queried. Current RLS claims in older task notes are historical evidence, not a new verification.

## Design system and reusable pieces

Tailwind v4 uses CSS-first `@theme` in [globals.css](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/globals.css:6). The public stylesheet is [site.css](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/styles/site.css:1). shadcn configuration exists, with a small Radix/CVA button foundation; this is not a large prebuilt component system.

- Identity already exists: `<Z>` mark, `zg0ul`, green `#74c56b`, ground `#0a0b0f`, warm foreground `#f0ebd8`, Bricolage display / Geist reading / Geist Mono metadata.
- Reuse SiteNav, SiteFooter, SectionHead, ProjectCard/ProjectBrowser, ExperienceRows, ContactForm, LetterRise, CaseStudy, and the existing Button/Pill treatment.
- Home currently composes hero → tool marquee → selected projects → expandable experience → numbers bento → contact. About has portrait, principles, awards, education, community and skills.
- Selected work already has a staggered 7/5 and 5/7 layout. Replacing it with a generic bento would lose existing editorial structure.
- Generic halo gradients, bobbing chips, spotlight cards and a long tool marquee are the biggest visual conflicts with the new brief. Remove or reduce those as part of an approved redesign; keep the content they currently carry in a more purposeful hierarchy.
- Legacy utility classes and remapped “navy” names coexist with public tokens. Migrate only touched public styles; avoid a global token rename that unexpectedly restyles admin.

## Existing motion: more is already built than production suggests

| Behavior | Implementation | Assessment |
|---|---|---|
| Heading entrances | Server-split characters, CSS rise/rotate/blur | Reuse sparingly. Avoid character animation on every heading; preserve readable heading semantics. |
| Section reveals | IntersectionObserver adds `.in`; MutationObserver finds newly rendered content | Lean foundation; too many hidden states can create gaps if the runtime fails. Arm enhancements after initialization rather than hiding everything because a pre-paint `.js` class exists. |
| Scroll | Passive listener, requestAnimationFrame, nav/progress CSS state and capped parallax | Keep shell state lightweight. Do not let this and GSAP write the same `transform`. |
| Pointer | Custom dot/ring plus card spotlight, gated to fine pointer and no reduced motion | Optional decoration, not navigation. Native cursor is the safer default for forms and text selection. |
| Navigation | React ViewTransition wrappers + `transitionTypes`; card/cover share names | A useful continuity feature is already implemented. Test support/fallback instead of adding a router overlay system. |
| Experience/menu | CSS grid expansion, stateful client controls, inert closed content | Reuse; shorten timings, preserve keyboard behavior, and define focus return. |
| Ambient | Marquee, halo, bob, ping, scroll cue | Many independent loops weaken hierarchy. Replace with limited project-specific motion. |
| Intro | Session-gated full-screen logo splash; starts exit at 2.5s and animates for 0.85s; 5s boot fail-safe | Direct conflict with “avoid unnecessary loading screens.” Retain the mark, integrate a short non-blocking header moment instead. |

Evidence: [MotionRuntime](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/components/site/MotionRuntime.tsx:6), [LetterRise](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/components/site/LetterRise.tsx:21), [template](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/(site)/template.tsx:1), [project morph](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/components/site/ProjectCard.tsx:38), [boot script](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/layout.tsx:24).

`motion` is already installed and used in admin; the public motion system primarily uses CSS and its custom runtime. Retaining the dependency does not justify importing it into every public section. Next’s installed vendored React exports ViewTransition; a plain Node `require('react')` check would misleadingly suggest otherwise. The real acceptance test is navigation in the built Next app.

## Content and asset findings

The useful narrative is broad engineering competence: Goldentik production full stack, Maluk production Flutter/backend, SAGER applied AI/geospatial work, SARAB accessibility hardware, Wall-Crawler robotics, and competition/community evidence. It should not be reduced to a mobile-only identity.

The live homepage currently foregrounds Searchable Images, Tipsy and Trivioso. That makes small learning apps compete with more substantial professional work. The local selection algorithm puts featured projects first and tops up by recency; it has no explicit editorial ordering field. Prefer deliberate featured selection now; add a small ordering field only if the CMS needs predictable control. Missing professional case studies are a content problem, not an animation problem.

Confirmed public case body: [Searchable Images](https://zg0ul.com/projects/searchable-images) already explains upload → Gemini metadata → Postgres search, failure handling, GIN indexes and RLS. This is a good first narrative prototype. It currently exposes raw custom block payloads on the old production renderer; the workspace renderer supports them. Validate the same saved body against both versions before release.

Public assets occupy roughly 13MB on disk: portrait, portfolio thumbnail, seven award photos, résumé PDF/two page PNGs, logos/icons and error illustrations. Award originals include multi-megabyte JPEGs; rendered Next Image variants reduce delivery cost but do not make originals free. No production product-recording library or optimized 3D model is established by the local asset inventory. Do not design a launch around assets that do not exist.

Content questions to resolve before publication:

- Confirm which Goldentik/Maluk UI captures and architecture diagrams may be public. Use public-safe summaries until then; do not invent interfaces or expose internal data.
- Treat the profile’s 227 feature PRs / 13 services / ~290 test files as supplied claims, not independently audited impact. Prefer concrete shipped behavior over large code/PR counts in the hero.
- Reconcile the résumé PDF and PNGs with updated profile data. The task log says the PDF is stale; this audit did not extract it to prove each difference.
- Check competition names/dates and the approximate Maluk user count before repeating them in new copy.

## SEO, accessibility, mobile and performance priorities

**Important: résumé text and canonicals.** [Résumé route](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/(site)/resume/page.tsx:59) renders images of PDF pages, with only a generic hidden explanation. It does not provide a real HTML résumé. Keep the existing PDF URL, add selectable semantic role/education/skill content, and use the image preview as optional presentation. Root canonical is the home URL; About, Projects and Résumé do not override it. Give every indexable page its own canonical. Project details already set their slug canonical. [Sitemap](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/sitemap.ts:37) includes redirected `/awards`; omit that entry and retain `/about`, rather than adding a fragment as a distinct sitemap URL.

**Important: motion fallback.** Reduced-motion CSS already makes many reveals static and disables parallax visually. But the scroll runtime continues its bookkeeping, and matchMedia for pointer/cursor is sampled at mount. React to preference changes, remove smooth scrolling under reduced motion, skip scene initialization entirely, and avoid CSS transitions that remain unintentionally active. Hover-pausing the current marquee is not a complete keyboard/touch pause mechanism; remove the loop or add an accessible pause control.

**Important: reading access.** Existing skip link, landmarks, focus outlines, labelled form controls, filter `aria-pressed`, menu `aria-expanded` and closed-state `inert` are useful. Preserve them. Confirm menu Tab order, Escape and focus return; if presented as a modal, add appropriate dialog semantics and focus management. Do not claim a focus trap currently exists. Keep project details available without hovering. A JavaScript-disabled visitor can see CSS reveal content, but client-only controls/closed experience disclosures still need usable fallbacks.

**Important: speed.** Do not equate excluding opacity-zero elements from LCP with a fast readable page. Measure the time the actual hero and role become visible. Keep initial HTML useful, give media dimensions, avoid loading WebGL before work is readable, and measure long tasks/INP during scroll. The old task log’s 430KB raw / 128KB gzip homepage JS and “axe clean/CLS 0” are historical local results, not current measured baselines.

**Mobile evidence is limited.** At a 390px CSS viewport production recomputed the hero from 60px to 24px and switched to icon navigation. An immediate width sample retained a much wider document scroll width; this could be transient/canvas overflow and needs a settled visual/device check before calling it a defect. The workspace has a different expanding mobile menu. Test 320/390/768/1440px, 200–400% zoom, landscape, touch, iOS Safari and a mid-range Android device. CSS viewport resizing is not a physical-phone test.

**Polish: metadata.** Root Open Graph title still emphasizes Flutter; its `.jpg` URL declares PNG and has a double slash in the storage path. Align page/share copy with software engineering first and verify the actual image response. No need to change existing URL slugs.

## Adjacent engineering findings (separate from visual redesign)

These are source findings, not penetration-test results. Address independently so visual work does not hide them:

- [Contact handler](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/api/contact/route.ts:108) checks presence/email shape but does not enforce string types, request bounds or lengths server-side; later HTML interpolation is unescaped. Escape email markup/encode link values and validate payloads. Its process-local rate limit also assumes trustworthy proxy IP headers and a single process.
- [Project GET by ID](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/api/projects/[id]/route.ts:13) uses the privileged client and `select('*')` without the write handlers’ admin guard. Current public project data may be the same, but this is an unnecessary privileged public boundary. Guard editor reads or use an explicitly public allowlist.
- Public analytics ingestion accepts weakly validated client input; bound payloads and abuse rates. [Stats API](/Volumes/Dev/Coding/SWE/Projects/portfolio/src/app/api/analytics/stats/route.ts:798) generates random active-user/exit-rate figures. Do not use those as evidence that a redesign converts better.
- Editor upload UI says 5MB while the server accepts 8MB. Align the message when next touching that UI.
- `eslint-config-next` remains 15.2.4 against Next 16 in the manifest. Review compatibility during the baseline phase; a research task is not a reason for a dependency sweep.

## Coverage and exclusions

Repository-wide inventory covered source routes, public/admin components, sections/hooks, CSS, content, auth, APIs, project caching, upload/editor paths, config, scripts, deployment workflow and public asset names/sizes. Public source and integration boundaries were read in depth; very large repetitive analytics/editor UI and icon definitions were reviewed by structure, usage and targeted risk searches, not audited line by line. Generated output, node_modules internals except the React alias check, lockfile internals, binaries, secret values and external Supabase schema/policies were excluded. No application tests/build or authenticated production admin actions were run. Existing task notes were read as history and explicitly separated from new evidence.

Pre-existing working changes to About, profile, HomeHero and Numbers were preserved. This research adds documentation and task tracking only.
