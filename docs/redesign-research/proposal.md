# zg0ul — interactive portfolio design proposal

17 November 2026 · Research proposal, not an approved implementation specification.

**Recommendation: B, Cinematic Technical Storytelling, organized around “From interface to system.”** Make the software engineer immediately understandable, then use one controlled visual sequence to reveal the decisions underneath a real product. Keep a conventional work index and résumé available throughout. Begin with DOM/CSS and the existing Next stack; add scoped GSAP for the scene. WebGL and smooth-scroll replacement are optional later decisions.

The visual references are now verified from screens. Every requested site was captured as desktop and phone (emulated) frame sequences. Interactions captured: Snellenberg row hover and case handoff, Brittany hover, Henry START, Bruno click-to-start, and long-wait retries for Gianluca and Corentin. No menu open or Back-from-case was captured on any reference (see [references](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/references.md) and [captures/](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/)). Two remain unseen: Henry's world beyond START and Bruno's driving scene. Timing is inferred from frames, not watched. [Repository audit](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/audit.md) separates current code from the older live deployment.

**Proof of concept:** [poc/cutaway.html](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/poc/cutaway.html) is a standalone page in Motion v2 tokens using the real public Searchable Images screens. It contains the hero with its dimension line, the work index with leader-line hover, and the three-beat cutaway (sticky and scrubbed on desktop, plain numbered figures on phones and under reduced motion). It has no dependencies and adds nothing to the app. Open it from disk.

## Decision needed first: what this changes in the approved Motion v2

You approved Motion v2 on 13 November. This brief bans some of what it contains (gradient blobs, glow, generic bento, unnecessary loading screens). The table lists every collision so none of it changes silently. The local branch was captured today ([home](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-home.jpg), [splash](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-splash.jpg), [pages](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/sheets-local-pages.jpg)). Note that zg0ul.com in production is still the *older* glowing-border site, not Motion v2.

| Motion v2 element | What it does today | Proposal | Reason |
|---|---|---|---|
| Green `#74c56b`, Bricolage/Geist/Geist Mono, `<Z>` mark, dark ground `#0a0b0f` | Identity | **Keep.** Direction B is built on these. | The identity is the part that works. Concepts A and C use light grounds for contrast; they are not recommended. |
| `<zg0ul>` → `<Z>` splash | Full-screen, ~3.3s on first visit per session | **Change:** draw the `<Z>` inside the nav (~800ms) while the hero is already readable. Keeping a splash under 1.2s is the fallback option. | The brief rules out unnecessary loading screens. 7 of 14 references gate content, and it is their weakest moment. |
| Letter-rise headings | Name and every section title | **Keep** for the hero name and case titles only. | Strong references commit to one big type gesture. Here the name gets the dimension line instead. |
| Custom cursor | Dot and ring site-wide | **Keep, with a job:** a "View" label over the work index (fine pointer only), native cursor elsewhere. | This is the Snellenberg pattern: the cursor carries information. |
| Hero halo, bobbing chips, tilted portrait | Ambient | **Drop** the halo and chips. Move the portrait to About or show it smaller. | The brief bans gradient blobs and glow. They also split attention away from the name. |
| Skills marquee | Pill ticker under the hero | **Drop from home.** Grouped plain list on About. | Low recruiter value, no pause control, and it reads as a generic AI-portfolio pattern. |
| "The short version" bento | GitHub graph, 3×, 3.58, 227, 70 wpm, Amman tile | **Replace** with one typographic evidence row (3–4 facts, no cards). Move the GitHub graph to About. | The brief bans generic bento. The facts survive. |
| Selected-work card grid | 7/5 alternating cards | **Change** to the index list (leader-line hover) plus the cutaway. | 5 of 14 references present work as an index plus media. Cards are not wrong (Heckel and Bodak use framed media), but the index reads as deliberate and carries the annotation motif. |
| Scroll reveals | Most blocks | **Keep, reduced** to media and headings, with no paragraph stagger. | They add motion without delaying reading. |

**Motif, new from the screens:** engineering-drawing annotation. That means leader lines, numbered callouts and dimension ticks, drawn in the accent over real product UI. It appears in three places: the hero dimension line, the index hover, and the cutaway. It comes from the mechatronics background and is not borrowed from any one reference (Heckel's blueprint callouts and Samuhlo's hand marks prompted it). This is the "recognizable as zg0ul" element the earlier version of this proposal lacked.

## The design argument

A recruiter should learn who you are, what kind of work you ship, and where the strongest evidence is within the first screen and one short scroll. An engineering lead should be able to follow a project from user problem to architecture, trade-off, delivery and outcome. Motion should make that explanation easier to follow.

Specific material this portfolio owns:

- A mechatronics education connected to real software delivery, rather than an unrelated degree badge.
- A production Flutter rebuild with bilingual interfaces and backend contributions at Maluk.
- Current Next.js/NestJS/PostgreSQL work on a multi-tenant commerce platform at Goldentik.
- Coordinated work across services/repositories, useful as a systems narrative rather than a contribution counter.
- Computer vision and geospatial prototypes from SAGER.
- A public Searchable Images project with existing screenshots and a clear metadata/search pipeline.
- SARAB reading glasses: a real accessibility-oriented hardware/software artifact.
- Wall-Crawler: a robotics/computer-vision capstone that can demonstrate the bridge between physical systems and software.
- Existing competition photographs and awards, including international pitching at GITEX.
- The `zg0ul` name, `<Z>` mark, existing green accent and Amman identity.

**Concept sentence:** on this site, the path from a product interface to the engineering underneath it becomes the main visual transition. This is an organizing device, not terminal decoration or an invented engineering dashboard.

Claims and evidence determine homepage sections:

| Claim | Evidence | What the visitor can do |
|---|---|---|
| Mohammad is a practicing software engineer | Name, current role, concise cross-domain description | View selected work or download résumé immediately |
| He ships substantial systems | Goldentik/Maluk role summaries and approved work media | Open a real case study |
| He understands how the pieces fit | One interface-to-system sequence | Follow or skip directly to the explanation |
| His range is grounded in finished work | AI search pipeline, SARAB/Wall-Crawler, competition photo | Read a second discipline-specific case |
| His responsibilities are clear | Experience dates, role/ownership, collaborators/constraints | Expand detail or visit HTML résumé |
| He is reachable | Plain email and existing form | Contact without navigating a visual experiment |

No invented metrics, customer logos, employer endorsements or fabricated product UI. Production outcomes should outrank line counts, typing speed and GitHub activity. Preserve the latter content where useful on About; it does not need hero priority.

## Three distinct creative directions

These are design proposals. Their reference combinations use principles, not another developer’s branding. Exact choreography from inaccessible references remains a validation task.

### A — Premium Minimalist Engineer: “The work, clearly”

An editorial portfolio with a light warm ground, dark type and dark green details. The identity is large and direct; project screenshots carry the visual weight. The work page resembles a carefully typeset project catalogue. Technical depth lives in readable case studies with restrained diagrams and generous image sequences.

Desktop layout:

```text
<Z> zg0ul                     Work   About   Résumé   Contact

Mohammad Zgoul                Software engineer in Amman
                             Current role + one sentence
View work                    Download résumé

[large real product capture — first selected project]
Project / responsibility      What changed for the product

Experience rows              Second project / smaller capture
One engineering diagram      Awards photo + short context
Email                        Existing contact form
```

Phone: name/role/actions first, then one full-width image and ownership/outcome text per project. No hidden preview, sticky storytelling stage or swipe dependency.

**Reference combination:** Brittany’s readable experience structure, Dennis’s role/credits and next-case handoff, Eduard’s repeated link-label treatment, Rauno’s precise small feedback. The resulting layout is neither Brittany’s split navy résumé nor Dennis’s portrait/name hero.

**Motion:** 160–220ms link/control feedback; 320–480ms image/section entrance over 12px maximum; 400–500ms shared cover transition when supported. One header-mark gesture, no intro overlay. No parallax behind reading text. Project focus and hover receive equivalent emphasis; pointer movement never moves the target away.

**Tokens:** ground `#f3f1e9`, ink `#17221d`, secondary `#526058`, accent `#286148`; Bricolage display retained at 500–650, Geist reading 400/500, Geist Mono for compact factual metadata. Desktop hero 88–112px, phone 44–56px; body 18px desktop/17px phone; 64–68ch reading measure. 12-column desktop / 4-column phone, max width 1248px, gutters 48px/20px, image radius 10px, control radius 999px. Spacing uses 8/16/24/40/64/96/144px.

**Technology:** CSS and the existing reveal/runtime primitives; retain native/React view transitions with fallback. No GSAP, Lenis or Three required. Motion stays in existing admin unless a real public gesture needs it.

**Strengths:** best scanning, mobile behavior, lowest payload and maintenance cost; fits existing content immediately. **Weaknesses:** least cinematic; can feel safe unless real imagery and typography are excellent. It must still have a signature shared-image transition and clear interactive project details, rather than simply stripping everything away.

### B — Cinematic Technical Storytelling: “From interface to system”

A dark editorial portfolio retaining the green mark, warm type and existing display family. The hero establishes the engineer. Selected work then opens one visual “cutaway”: the real interface stays spatially anchored while a short explanatory diagram and the outcome appear around it. A pale reading field in a case study can signal a deeper explanation; it is not a random theme change.

Desktop layout:

```text
<Z> zg0ul                     Work   About   Résumé   Contact
Mohammad Zgoul
Software engineer            Current role / short description
View work                    Download résumé

SELECTED WORK (index, not cards)
01  Goldentik ───────────────  Multi-tenant commerce · stack · year
02  Maluk ───────────────────  Fintech, Flutter rebuild · stack · year
03  Searchable Images ───────  AI image search · stack · year
    (leader line draws on hover/focus; "View" cursor on fine pointers)

ONE BOUNDED STORY (the cutaway)
[anchored interface]         1. User task
[same frame + callouts 1–3]  2. Engineering decision
[result + callouts 4–5]      3. Outcome / trade-off

Two other projects           Experience rows
One real award photo         Contact
```

Phone: the three story beats become ordinary sequential figures with captions. Optional “Interface / System / Outcome” buttons can change a single figure when beneficial, but all explanation remains in the document. No pinning, forced horizontal travel, or hover-only information.

**Reference combination:** Dennis’s work-to-case continuity, Maxime’s pairing of technical explanation with experiments/production contributions, Stefan’s controlled typographic identity, Eduard’s responsive hierarchy, Brittany’s information access. Codrops/Osmo/Larose contribute limited implementation patterns for SVG trace, sticky media and masking. Canvas-heavy references inform the ambition for coherence; unverified visuals are not specified as facts.

**Motion:** one main scroll timeline; image expands modestly, annotations connect the UI to a system diagram, then the final state resolves into a normal case link. Typography moves once on arrival, not continuously. Project card/cover continuity and consistent label feedback form the other signature interactions. The reading path remains complete with motion off.

**Tokens:** ground `#0a0b0f`, surface `#111319`, warm ink `#f0ebd8`, secondary `#c9c5b5`, accent `#74c56b`. Optional explanation field `#e9e7dc` with ink `#17221d` and dark green `#286148`. Bricolage 600–750 display, Geist reading, Geist Mono only for role/date/diagram labels. Hero 96–128px desktop / 48–60px phone; section titles 48–72px / 32–40px; body 18px / 17px, line-height 1.55–1.65, 64–68ch. Same grid/spacing foundation as A, media radius 12px, controls 999px. No glow, ambient grid or spotlight-border vocabulary.

**Technology:** existing Next/CSS/React view transitions, plus GSAP + ScrollTrigger for a lazily initialized, scoped timeline if the DOM prototype needs coordinated scrub/pin. CSS handles controls and disclosures. Start with native scrolling. No public Motion imports are required by this concept; no WebGL in version one.

**Strengths:** best balance of distinctiveness, engineering evidence and scan speed; maps directly to your multi-layer work. **Weaknesses:** needs real approved product assets and careful narrative editing; pinning/layout/route cleanup can regress on phones or resize if poorly scoped. More verification than A. If the story is not clearer than a static three-figure sequence, keep it static.

### C — Interactive Engineering Playground: “The workbench”

A conventional portfolio surrounding one optional, carefully bounded 3D engineering artifact. Visitors can inspect a real SARAB or Wall-Crawler object and select labelled subsystems, each linked to a readable explanation. Production web/mobile experience remains first. The playground is a demonstration of engineering reasoning, not an alternate way to find your email.

Desktop layout:

```text
<Z> zg0ul                     Work   About   Résumé   Contact
Name / software role / current work / résumé
Production work: Goldentik and Maluk

ENGINEERING OBJECT
[poster of actual artifact]   Purpose + your contribution
Explore model (optional)      Read case study
After opt-in:
[bounded 3D viewer]           Sensor / Processing / Actuation
Rotate left / right / Reset   Selected subsystem explanation

AI and hardware work index   Experience   Contact
```

Phone: poster and subsystem buttons first; opt-in viewer only if it works well on the target device. Touch drag rotates only inside an explicitly activated viewer. Page scroll remains native. Every subsystem is reachable through DOM controls; a canvas hotspot is never the sole route.

**Reference combination:** Bruno/Henry as study targets for conceptual unity and spatial explanation (their current rendered experiences remain unverified), Maxime for a technical explanation beside an experiment, Laxspace for a separate sandbox, Brittany for a reliable résumé path. Use your actual hardware artifact; no driving world, retro OS or generic floating laptop.

**Motion:** local orbit and an interruptible 450–650ms camera move to a selected subsystem; no idle auto-spin. Short exploded-view motion only if it explains construction and the model supports it. A DOM caption changes with selection; reduced motion uses fixed views. All core content precedes the viewer and remains accessible if it fails.

**Tokens:** ground `#e6e7e2`, ink `#17211d`, accent `#286148`, viewer ground `#151b18`, viewer ink `#edf2ed`; retain Bricolage/Geist. Hero 80–104px / 44–56px, labels at least 14px, body 18px / 17px. Object viewport uses a stable aspect ratio, 16px radius, unboxed adjacent explanations and 44px minimum controls. Same spacing/grid system prevents a separate “tech demo” identity.

**Technology:** lazy client-only React Three Fiber/Three module after opt-in, a minimal controls helper if necessary, CSS for surrounding UI. Demand rendering, capped DPR, compressed model/textures, no post-processing by default. No physics engine, Lenis or global canvas required. A DOM diagram may prove sufficient and should be tried first.

**Strengths:** strongest demonstration of the mechatronics/software connection and potentially memorable craft. **Weaknesses:** highest asset, accessibility, battery and QA cost; risks obscuring current software competence. No optimized model exists in the current inventory. Not the recommended first release.

## Recommendation and deliberate limits

Choose **B**. A is a useful implementation baseline, but as the final direction it risks repeating the earlier “polished but basic” result. C can become an optional project-specific extension after the content and reading path are proven. B puts the cinematic work where it explains something real.

Identity remains `zg0ul`, `<Z>`, green, Bricolage/Geist and understated language. Recurring visual logic: a product frame, an explanation beside it, a connecting trace, and a clear handoff into the case. Different project disciplines use the same hierarchy, spacing and interaction behavior. Avoid literal circuit-board backgrounds, fake terminal chrome, animated skill clouds, arbitrary card grids, music, custom cursor dependencies and loading theatre.

Version-one signature interactions:

1. **Interface → system → outcome:** a single bounded homepage story, first prototyped with public Searchable Images assets/content. Later use professional work if permission and evidence make it stronger.
2. **Project → case continuity:** with cards gone, the shared element is the project *name*: the index row title morphs into the case-study h1 through the existing React ViewTransition, and the case cover fades in beneath it. This replaces the card-to-cover morph and is Snellenberg's idea of carrying the name across the route, without its 1.5s full-screen wipe. Unsupported browsers navigate normally.
3. **One explanatory interaction inside a case, conditional on a verified fixture:** for Searchable Images, choose a sample query and reveal matching metadata. Start with static annotated public screenshots. Only add the interaction after curating a small explicitly public-safe sample, verifying image rights and metadata provenance, and committing a fixed local fixture (never production user records). Label it as a precomputed demonstration; no claim of live AI inference and no API/key/upload requirement. It is an optional part of the case, not a hero gimmick. If the fixture is unavailable or the interaction adds no understanding, retain the static figures.

## Homepage and case-study architecture

Preserve `/`, `/projects`, `/projects/[slug]`, `/about`, `/resume`, `/#contact`, all existing media/PDF paths and `/awards` → `/about#awards`. Keep current API contracts and admin routes outside the visual redesign. No new lab route or case slug is required for the first prototype.

### Homepage: scan first, depth next

1. **Header and hero.** Name as h1; “Software engineer” remains visible, with “Full-stack engineer at Goldentik” as factual current context. Proposed supporting copy: “I build mobile apps, web platforms and computer-vision systems.” Amman appears once. Main action “View work”; résumé as a plain secondary action. First case title should enter view on a typical 1366×768 laptop without a fullscreen portrait/animation taking precedence. Keep portrait smaller or move it to About.
2. **Selected work, as an index.** One row per project: number, name, a leader line that draws on hover/focus, discipline · stack · year. No hover-only information: the row text is complete without the line or cursor label. Lead with substantial professional delivery, subject to publication rights. Goldentik: a named shipped capability and your contribution; Maluk: production Flutter rebuild with bilingual/mobile/backend scope. If a public case does not exist, use a visible role summary linking to `/#experience`; do not render a fake case link. Existing public Searchable Images is the safe first case-study story. Keep a second AI/hardware item for breadth; demote Tipsy/Trivioso to the complete archive.
3. **One engineering story, on the homepage only.** Three beats using real media and a hand-authored diagram. All text and figures render server-side; only their visual relationship changes with scroll. End with a normal link into the corresponding existing case. The case uses ordinary figures and deeper prose, not a second copy of this pinned sequence. Do not duplicate a long hero, multiple pinned projects and a second manifesto.
4. **Experience.** Current role, dates, one readable ownership summary for every role. Expand for details using the current component. Essential responsibility must not require expansion; no-JS renders full role details or links to an HTML résumé with them.
5. **Breadth and evidence.** One robotics/accessibility artifact plus an actual competition photograph and short caption; link to About’s awards section. Keep education/skills/community detail on About, not in an enormous home tool ticker.
6. **Contact.** Existing form and direct email. One clear heading, honest submission/error feedback, no footer takeover that hides contact or traps scrolling.

### Case study: reusable shell, distinctive evidence

```text
Breadcrumb: Projects / [existing title]
Title + one sentence describing the problem/result
Role / dates / team & ownership / status / live or repository link
Real cover with useful caption
At a glance: problem, contribution, verified result

On this page (desktop)         Main reading column
                              Context and constraints
                              System / key design decision
                              Interaction or implementation detail
                              Trade-off and failure handling
                              Evidence / outcome / limitations
                              Reflection and what changed
Next project                  All projects
```

Use the existing CaseStudy renderer, heading outline, captions, gallery and callout blocks. A short case should not be forced into every heading. Professional work must identify team work versus your responsibility and describe redacted material honestly. Screenshots show a task; diagrams explain a decision; results use evidence with time context. Neither “54 screens” nor “227 PRs” alone proves product quality.

Phone TOC becomes an ordinary “On this page” disclosure near the introduction, with real anchors. Body text should not animate paragraph by paragraph. Preserve readable content without JS; no iframe or canvas carries essential text.

### Minimal data/content changes

Keep `long_description` and existing block syntax. First add role/team/result context as ordinary Markdown with current blocks. Keep a small typed presentation mapping by existing slug for the single prototype’s assets if needed; do not immediately redesign the database. If editors later need reusable narrative scenes, introduce one backwards-compatible typed block with validated fields for figure, caption and annotation; never executable MDX or arbitrary scripts from the CMS. Add explicit project ordering only when editorial control cannot be expressed by existing featured flags. Every change to cached data must retain tag and route invalidation.

## Motion and interaction specification for B

### Ownership: one system per job

| Job | Owner | Limit |
|---|---|---|
| Layout, hover/focus, nav, disclosure and simple entrance | CSS + small existing React state | Do not pull in a timeline library for a button. |
| Shell scroll position and progress | Existing light runtime | Cache queried targets, batch layout reads before writes, stop unnecessary work in calm/offscreen states. |
| One coordinated scroll scene | GSAP + ScrollTrigger, scoped to a client scene island | Remove that scene’s `data-par`/reveal writes from MotionRuntime. GSAP owns its transforms only. |
| Route/cover continuity | Existing React/native ViewTransition + CSS | No Barba, frozen-router workaround or second full-screen route overlay. |
| Stateful gestures/layout animation, if later justified | Existing Motion dependency, narrowly imported | Not in the first B prototype; never drive the same property as GSAP. |
| Optional object rendering, later | R3F/Three inside the activated viewer | No DOM text in canvas; no permanent render loop. |

GSAP is justified only by the coordinated sequence, not by basic reveals. [ScrollTrigger’s official model](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) supports pin/scrub/timeline cleanup; prototype the static/sticky DOM first, then add it if measured behavior is better.

### Timing and state contract

| Interaction | Normal motion | Touch / keyboard | Reduced motion / failure |
|---|---|---|---|
| Initial render | Role, name, actions readable at first paint. `<Z>` mark draws in the nav (clip reveal, 800ms); hero dimension line grows from centre (700ms, label fades at 800ms) | Actions usable immediately | All static; no splash or hidden hero; line and mark shown complete |
| Work index row | Name shifts 8px, leader line scales 0→1 from the left (450ms); fine pointer also gets a "View" cursor label | Same on `:focus-visible`; whole row is one link | Instant colour change; line shown, no shift |
| Section arrival | One 400–500ms 12px entrance for media/heading; no paragraph stagger | Same information before enhancement | Content visible; do not arm hidden styles until runtime is ready |
| Link/control | 160–220ms color/underline; optional label translation under 4px | Focus-visible receives equal emphasis; target stays still | Instant color/outline; no translation required |
| Mobile menu | 220–280ms panel movement; background scroll locked | Button with aria-expanded; Escape closes; focus returns; if modal, contain focus and inert background | Instant open/close with identical semantics |
| Experience detail | 200–280ms panel expansion; multiple roles may stay open | Button Enter/Space; focus stays on trigger | Instant expansion; no-JS readable details |
| Project cover | 420–520ms shared-image transition | Plain link works with Enter, new tab and browser Back | Standard navigation, focus/scroll restoration preserved |
| Story (cutaway) | 200svh track, sticky stage. Beat 1: metadata panel masked. Beat 2: panel unmasks, callouts 1–3 draw in order (SVG `pathLength` + dash offset scrubbed by progress, pin pops, note fades at 85%). Beat 3: screenshot crossfades, callouts 4–5 draw. Segmented ruler shows progress | Phones/coarse pointer/short viewports: numbered pins on static figures, numbered notes below; anchors skip story | All figures/captions in normal flow, no pin/scrub; same numbered pins |
| Sample image search | Query choice filters a fixed documented sample; 160–200ms emphasis | Buttons or labelled input; results count announced on deliberate change | Immediate update; baseline examples/captions still readable |
| Contact | Immediate validation + honest pending/success/failure states | Error summary/live status, labelled fields; retry retains values | No motion needed |

Use existing ease-out `cubic-bezier(.2,.8,.2,1)` for settling and one shared in/out curve `cubic-bezier(.7,0,.2,1)` only for larger transformations. Avoid spring overshoot on reading content. These are proposed timing values to verify, not measured values from references.

### The single story in concrete terms

Prototype Searchable Images using the existing route and public sample assets:

- **Beat 1, user task:** a real gallery screenshot and the problem of finding an image without manually tagging it.
- **Beat 2, engineering:** the same frame remains recognizable; an adjacent DOM/SVG diagram shows upload → server analysis → metadata arrays/GIN search. Emphasize one connection at a time. The full diagram and explanation remain readable in static mode. Do not imply the AI query itself runs while scrolling.
- **Beat 3, outcome:** show the existing sample result/detail view and explain the prototype’s useful result plus the failure path: upload succeeds even when analysis fails. Label this as an internship prototype, not a production performance benchmark.

Desktop enhancement only when width ≥1024px, height ≥700px, a fine pointer is available and reduced motion is off. Coarse-input devices use sequential figures even at tablet widths. A prototype starting point is a 200svh wrapper with a 100svh sticky figure: approximately one extra viewport of scroll, not a long film visitors must finish. Keep text outside clipping layers. If a shorter laptop cannot comfortably show media plus captions, disable pinning. No scrubbed video in version one; static images avoid seek/decode overhead. Provide direct “Read case study” and section links throughout.

For reverse/fast scroll and restored routes, derive state from progress rather than relying on a callback sequence. GSAP matchMedia/context teardown must restore DOM/CSS and kill triggers/listeners on route changes. Refresh measurements after fonts/images settle and after orientation/viewport changes. Avoid React state updates on every animation frame. Test Back into the middle of a story, deep-link anchors inside it, filtering then opening a case, and opening a case in a new tab.

### Accessibility and delivery constraints

- Respect `prefers-reduced-motion` in CSS and JavaScript, including changes during a session. Also set `scroll-behavior:auto` in calm mode. [Motion’s hook](https://motion.dev/docs/react-use-reduced-motion) and [React’s transition guidance](https://react.dev/reference/react/ViewTransition) support explicit handling; React transitions do not disable themselves automatically.
- Keep native scrolling by default. Space/PageDown/Home/End, text selection, browser Find and ordinary anchors must work. No wheel interception to force scene completion.
- At least 44×44px primary controls, visible focus, meaningful labels, 4.5:1 normal-text contrast and no color-only diagram state. Selected traces also change weight/label. Decorative duplicates are aria-hidden.
- No endlessly moving content without pause/stop; avoid the loop instead when it carries no meaning. No custom pointer required to understand a project.
- No-JS and failed-enhancement states contain the name, role, work links, summaries, case prose, figures and contact email. Filter fallbacks list all projects. Contact retains mailto if the client form is unavailable.
- Server-render meaningful HTML, metadata, per-route canonical, image dimensions and actual project links. Keep admin noindex. Add truthful Person/CreativeWork structured data only when its content is known; no speculative employer endorsement.
- Browser feature support is a release test. The [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) has distinct navigation mechanisms; feature-test the actual path and preserve a normal route fallback.

## Technology trade-offs and performance gates

| Option | Decision | Why / practical cost |
|---|---|---|
| CSS/IntersectionObserver | Default | Small, server-friendly, sufficient for controls/short reveals. Avoid blanket invisible states, large blur filters and unnecessary loops. |
| GSAP + ScrollTrigger | Conditional addition for B’s scene | Clear timeline ownership and responsive cleanup; adds public JS and geometry/lifecycle work. Load only with the scene; measure before retaining. |
| Motion for React | Retain existing dependency, no automatic public use | Useful for interruptible stateful gestures/layout; public CSS already handles current controls. Keep admin usage separate. |
| Lenis | Off initially; desktop experiment only if native scroll demonstrably hurts the story | Another scroll lifecycle, anchors, menus, route restoration and Safari/touch testing. If enabled, one ticker owner, anchors configured, touch stays native, teardown on routes. [Official README](https://github.com/darkroomengineering/lenis/blob/main/README.md) documents these integration points and limitations. |
| R3F / Three.js | Defer; only a case-specific optional viewer | Adds renderer/parser/assets/GPU cost without helping version-one story. Demand rendering and adaptive resolution are available in [R3F guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance); they do not make a continuous scene free. |
| Native/React View Transitions | Preserve and refine | Already integrated. No need for another animation dependency; handle feature support, names, reduced motion, focus and restoration. |

Project targets, to be measured on a representative mid-range phone and a local production build before release:

- LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; aim for CLS ≤0.05 on media-heavy pages. These align with [Core Web Vitals guidance](https://web.dev/articles/vitals). Field p75 and repeatable lab samples are different evidence; report them separately.
- Establish a fresh route-by-route baseline first. Keep initial compressed homepage JS within 20KB of that measured baseline; no R3F/Three in its initial chunks. The older 128KB gzip log is context only.
- Initial viewport media approximately ≤300KB mobile / ≤500KB desktop; one appropriately sized priority image at most, fonts subsetted/preloaded through next/font. These are budgets to validate against quality, not claims about current delivery.
- Load story code/media when near the viewport; respect data-saving signals where available and offer a static experience. Pause videos/graphics when hidden. No long tasks >50ms during a scripted scroll/menu interaction target; investigate traces, not just average FPS.
- A later viewer gets a separate opt-in asset budget (start with ≤1.5MB model/textures total), DPR capped at 1–1.5, demand frames, no post-processing default, context-loss/error boundary and a poster. Suspend offscreen and retain a “Use static view” control. Reduce quality or remove the feature if target devices struggle.
- Self-host assets and keep CSP narrow. If a graphics loader needs a worker/decoder URL, inspect and serve it locally; do not add broad `connect-src`/`worker-src` allowances by default. Camera/microphone access is neither needed nor proposed.

These budgets are acceptance targets, not promises before profiling. A feature that fails must simplify to its static design, not be hidden behind another loader.

## Phased implementation roadmap

No phase below has been implemented in this research task. Each phase should produce a reviewable increment; publication/deployment is a separate action.

| Phase | Concrete output | Exit gate |
|---|---|---|
| 0 — Evidence and baseline | Resolve live/workspace discrepancy, capture current production build/screens, inventory approved work assets, establish route/canonical/content checklist; triage adjacent API findings separately | Known starting build; recorded mobile/perf/a11y baseline; missing-publication-rights list explicit; no existing work overwritten |
| 1 — Static editorial foundation | B tokens/layout in existing shell; instant hero; deliberate selected work; HTML résumé; metadata/canonical fixes; remove splash/ambient clutter from public surfaces | Recruiter can find role, two substantive contributions and résumé quickly; useful page with JS disabled; 320px/zoom/keyboard pass |
| 2 — One isolated proof of concept | Three static Searchable Images beats, then a bounded GSAP variant, compared side by side during review | Motion improves comprehension; mobile/calm variants complete; no duplicated transform ownership; reversible module; no new CMS needed |
| 3 — Case studies and continuity | Improve existing template and shared image transition; author 2–3 substantial cases with real role/decision/outcome evidence; add sample-query interaction only if useful | Existing slugs/content render; admin preview matches; update/delete cache invalidation proven; new-tab/Back/keyboard routes work |
| 4 — Cross-device hardening | Production bundle analysis, throttled-device traces, axe + manual focus/screen-reader pass, resize/orientation/menu/restoration checks, reduced-motion live changes, no-JS and failed-media checks | Performance targets met or exceptions documented; no content trapped by animation; no unexpected console/CSP errors; screenshots and interaction recording reviewed |
| 5 — Optional object experiment | Small C-style viewer for one actual artifact, only if an optimized model and purpose exist | Beats static figure in understanding; no core-content dependency; separate payload/battery/fallback gates pass; otherwise omit |
| 6 — Release readiness | Content approvals, URL/redirect/sitemap/share check, fresh PDF/images, smoke checks and deployment/rollback notes | Approved concrete build and known rollback path; no launch based solely on old task notes |

Implementation map: evolve HomeHero/SelectedWork/ExperienceList/Numbers and existing CaseStudy/ProjectCard; add one scoped scene island; simplify MotionRuntime’s overlapping scene work; preserve `lib/projects`, API invalidation, admin authentication and editor pipeline. Do not rewrite backend infrastructure to support an art-direction change.

## Verification plan and open decisions

The prototype should be evaluated on a real laptop and phone, at desktop/phone widths, reduced motion, keyboard and normal scroll. Compare the same content with enhancement on/off. Ask a reader to identify your role, a shipped contribution, one engineering trade-off and the résumé destination without instruction. Record misses; do not invent a numeric “conversion improvement” from a design opinion.

### Reproducible acceptance matrix

The implementing engineer captures these artifacts against a production build, records the commit/build identifier and actual browser/device versions, and summarizes pass/fail before motion sign-off. The owner reviews content rights and the desktop/phone recordings. The final device models should be chosen from available hardware; until tested, label them unverified rather than substituting desktop emulation silently.

| Surface / route | Conditions | Pass condition | Evidence |
|---|---|---|---|
| `/`, `/projects`, `/about`, `/resume`, two existing project slugs | Chromium 1440×900, 1366×768; 768×1024; 390×844 and 320×568 CSS widths | No clipped essential copy/horizontal page overflow; role/work/résumé accessible; media proportions intentional | Named screenshots at each width, text/overflow checks |
| Same public routes | JS disabled, enhancement import fails, slow/failed image | Core copy/links/figures readable, all-project fallback, résumé content selectable; failure does not cover navigation | Screenshots plus rendered-HTML assertions |
| `/`, project detail, header/menu | Keyboard only; OS reduced motion on at entry and toggled while open | Logical Tab order, visible focus, no hidden target; menu Escape/focus return; no pin/parallax/smooth scroll in calm mode | Keyboard recording and manual result sheet; axe output as an additional check |
| Work → case → Back, archive filter → case, direct slug/hash, new-tab case | Chromium, Firefox and Safari/WebKit where available; transitions supported and disabled | Correct content and history; deliberate scroll restoration, no stale triggers/morph names, proper focus | Navigation recording, console/CSP log, automated assertions for URL/scroll/state |
| Homepage story | Tall/wide desktop then resize below breakpoint, short landscape viewport, fast forward/reverse scroll | ≤one extra viewport story travel; all three captions accessible; teardown restores normal flow; skip link remains usable | Scroll/resize recording and performance trace |
| `/` + largest case | Physical iOS Safari and a mid-range Android Chrome device, portrait/landscape | Native touch scrolling, readable static story on coarse input, usable menu and form; no critical errors | Device recording, versions/model and observed limitations |
| `/`, work/detail routes | Repeatable cold-load lab runs plus interaction traces; real field sample later if enough traffic | Budget table above met or a named feature simplified; no initial Three/R3F; report run count/throttle/profile | Bundle report, lab JSON, traces; field p75 kept separate |
| Admin preview/edit → public case | Local/test data, existing Markdown blocks and one legacy body | Renderer parity, tagged data and route caches invalidated after save/delete; original slugs/media kept | Editor/public before-after captures and cache/content checks; no production content mutations for testing |

Reference screens are now captured. Before copying the *timing* of a specific reference transition, review a short recording of it; composition and structure are verified. B's initial prototype depends on readable engineering content and its own measured usability, so it can proceed without inventing a missing reference animation. Full design sign-off should explicitly acknowledge any remaining reference gaps.

Before full implementation:

1. Confirm B or choose A/C after reviewing the layout sketches. These are proposed directions, not an inferred approval.
2. Review the Motion v2 delta table above and the [proof of concept](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/poc/cutaway.html) at desktop width and on a phone.
3. Confirm which professional screenshots/diagrams are public-safe and which projects have publishable outcomes. The existing public Searchable Images route is sufficient to start an isolated prototype.
4. Verify the updated résumé PDF and shared content facts. No new facts should be invented to fill a layout.

The immediate implementation candidate is deliberately small: an instant, readable B-style hero plus the three-beat Searchable Images section, using the current project data and existing route. This is the point to test the visual language before touching every page.
