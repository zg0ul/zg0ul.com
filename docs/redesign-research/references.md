# Reference study and transferable interactions

Research date: 17 November 2026. All 14 requested portfolio homepages were opened individually in the browser at 1440×900 and 390×844 CSS viewports; scroll input was sent. Some internal pages and targeted controls were also exercised.

**Visual pass added later the same day.** A second session captured every site with headless Google Chrome (Playwright, WebGL enabled): desktop 1440×900 frames at 1.5s and 5s, six wheel-scroll steps, an emulated iPhone 13 first screen plus one scroll, and targeted retries/interactions (Snellenberg row hover, Henry START, Bruno click-to-start, Gianluca/Corentin long waits, Brittany hover, Bodak link hover). Corentin was re-captured in full with certificate errors ignored, and the Snellenberg hover → case handoff was captured as a timed frame sequence. Menus and project open/back were **not** captured on other sites. Contact sheets live in [captures/](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/captures/) and each section below has a **Seen** paragraph. Limits: these are frame sequences, not watched motion, so easing feel and transition timing are still inferred. Phone captures are desktop-Chrome emulation, not a device. Henry Heffernan never got past START headless, and Bruno Simon's driving world was not reached.

[Raw captures](/Volumes/Dev/Coding/SWE/Projects/portfolio/docs/redesign-research/browser-evidence.json) retain the results. Off-screen, animated-clone and loader text can appear in DOM extracts; presence does not prove visible pixels. Canvas count does not establish Three.js, a particular shader, or good performance. All **techniques** below are implementation hypotheses for adapting an idea to zg0ul, not verified inventories of each reference’s source. **Cost** estimates describe our adaptation: low = CSS/small state, medium = choreography/measurement, high = custom graphics/assets/input plus fallbacks. No reference was benchmarked.

## 1. Dennis Snellenberg

[Homepage](https://dennissnellenberg.com/), [TWICE case](https://dennissnellenberg.com/work/twice).

**Observed (first pass, DOM):** Dennis Sans with an approximately 216px duplicated name heading at desktop; service/role copy, recent work rows, a fixed navigation shell and “View” cursor structure. The case has explicit role/services, credits, location/year, live link and a large next-case destination. Greeting-loader text remained in the DOM; its exit was not visually verified. At phone width the name recomputed to 144px, desktop navigation links disappeared from the main shell and selected work switched to a smaller set of image-oriented links. A work-link hover attempt hit duplicate anchors; no successful hover-preview animation is claimed.

**Seen (headless Chrome screenshots, 17 Nov):** Black “Olá” greeting card (~1.5s) → grey studio portrait, huge white name running as a continuous horizontal marquee across the lower third, small role text right, location pill left. Scrolling flips to a white editorial page: two-column statement + circular dark “About me” button, then a hairline-ruled RECENT WORK list (very large project names left, discipline right). Hovering a row dims the other rows and shows a floating media preview with a round blue “View” cursor that follows the pointer. Nav collapses into a round dark burger button after scroll. Phone: same portrait/name, menu dot, list becomes stacked image cards. [sheet](captures/sheet-snellenberg-d.jpg)

**Study/adapt:** project-row hover previews and the case handoff, now seen frame by frame ([sheet](captures/sheet-inter-a.jpg)). Clicking a row raises a black panel with a curved top edge from the bottom (~150–400ms), holds it with a small “• TWICE” label (~800ms), then exits upward to reveal the case: big title, a ruled Role/Credits/Location row and a round blue “Live site” button. Total is about 1.5s. For zg0ul, keep the *structure* (title, ownership row, one primary link) and the idea of carrying the project name across the route. Use the existing shared-element view transition rather than a 1.5s full-screen wipe. A pointer-follow preview needs a static thumbnail/focus equivalent.

**Fit/cost:** strong for confident project presentation and clear ownership credits; medium. Oversized looping names, greeting loaders and replacement navigation machinery offer little recruiter value. Avoid copying the grey portrait/name composition or characteristic menu geometry. Pointer tracking and giant image transitions need careful compositing and limited decoded image sizes.

## 2. Maxime Heckel

[Portfolio](https://maximeheckel.com/).

**Observed (first pass, DOM):** a fixed index/about/work/contact control shell, numeric progress scale, readable engineering biography, shader studies organized by subject, “View” and “Read study” links, and substantial Tango/Docker production-work explanations. One canvas and 15 video elements were present. Text explicitly describes refraction, post-processing, raymarching, and physics interactions. The phone-width DOM retained the subject groupings and links, while the small title changed from 24px to 20px. A Work-control click did not produce a confirmable navigation result.

**Seen (headless Chrome screenshots, 17 Nov):** Opens on a saturated blue blueprint field: isometric grid, translucent glass 3D “M” mark, scattered technical callout labels and dimension lines; scrolling darkens the scene and fades in a short bio, then switches to a dark editorial list of shader studies (text block + rounded media card per study, small year/category metadata). Floating pill nav (Index/About/Work/Contact) + a section chip. Phone keeps the blueprint scene and the same pill nav. [sheet](captures/sheet-heckel-d.jpg)

**Study/adapt:** couple an experiment to a technical explanation and a real production contribution. Use a diagram/screenshot to explain an engineering decision, then offer deeper detail. This is a better model for your AI work than a decorative shader behind a name.

**Techniques:** React Three Fiber is explicitly discussed by the author; our low-cost analogue is semantic HTML/SVG with one optional graphics island. Raymarching/transmission/post-processing would be high cost, GPU intensive, and require resolution controls/posters.

**Fit/cost:** high editorial fit; low–medium for interactive explanations, high for the graphics. Keep production work ahead of experiments. Do not turn the homepage into a long shader catalogue or preload every video.

## 3. Bruno Simon

[Portfolio](https://bruno-simon.com/).

**Observed (first pass, DOM):** current title “Bruno’s”, a fixed game container, one canvas and essentially no readable portfolio content in the captured DOM at either width. Scroll input yielded no useful content change. **Driving mechanics, environment art, navigation and mobile controls were not visible or verified.** This report does not assume the current version behaves like widely circulated older versions.

**Seen (headless Chrome screenshots, 17 Nov):** Glowing ring loader on a purple dotted ground → low-poly diorama (car, trees, bench) on a glowing disc with a hand-lettered “Click to start” + sound icon. A click restarts loading; driving was not reached headless in ~4s. Nothing readable about work appears before entering the game. Phone shows the same gate. [sheet](captures/sheet-bruno-d.jpg)

**Study/adapt:** the start gate is the lesson. The first frame is a beautiful diorama with no information about the person, and a click starts further loading. Coherence comes from one object world with one input metaphor.

**Techniques:** a comparable spatial experience would need WebGL, a scene/camera system, asset preparation and possibly physics; the current site’s exact libraries are unverified.

**Fit/cost:** poor fit as a résumé interface; very high asset/engineering cost and continuous GPU/input work. Transferable only as “one object, one metaphor” for an *optional* Wall-Crawler/SARAB viewer (concept C). Do not reproduce the driving-world idea. The driving scene itself was not reached headless; record it only if you want concept C pursued.

## 4. Stefan Vitasović

[Intro](https://stefanvitasovic.dev/), [Projects](https://stefanvitasovic.dev/projects).

**Observed (first pass, DOM):** Helvetica Now display/bold typography, repeated sliced copies of name/role text, CSS animation names containing `SlicedText_fade`, succinct professional context and three simple routes. The project index exposes 19 named entries, an index counter, one canvas and four videos. This is richer evidence than the intro metadata alone. A loading layer remained present. The phone resize did not produce a trustworthy settled typography adaptation; it cannot support a mobile-quality judgement.

**Seen (headless Chrome screenshots, 17 Nov):** Intro: name/role in blue Helvetica that glitches into horizontal sliced bars (a stack of grey/blue/black strips that resolve into text). Projects: light grey page, big “Select projects” + giant 01/19 counter, a two-column numbered index of 19 titles, and a large media stage that swaps imagery per item (WebGL-looking stripe/displacement transitions). Phone: intro slices fill the screen; project index not reached in the capture. [sheet](captures/sheet-stefan-d.jpg)

**Study/adapt:** one controlled typographic introduction, an indexed selected-work sequence, and consistent transitions connecting intro, index and project detail. Adapt sliced/masked text using CSS overflow/transform layers or a scoped timeline; keep a single accessible text equivalent and hide decorative duplicates from assistive technology.

**Fit/cost:** useful for identity and rhythm. The numbered index plus large media stage is the most directly transferable pattern for zg0ul’s work section (medium cost as DOM + one swapping image; high with WebGL displacement). The sliced-bar intro hides the name for over a second; too costly to legibility for a recruiter-facing hero. The phone project index was not reached.

## 5. Rauno Freiberg

[Current portfolio](https://rauno.me/).

**Observed (first pass, DOM):** a 32px identity statement with direct professional affiliations, Craft/Projects/Notes destinations, an email-copy control, very large “Craft”/“Projects” text layers and a fixed minimap structure. No canvas was present. The large document dimensions suggest a spatial DOM composition; they are not sufficient evidence of an overflow bug. Phone-width DOM retained the same destinations and minimap structure. This is the current site, not an assumed older minimalist list layout.

**Seen (headless Chrome screenshots, 17 Nov):** Light grey canvas; vertical wheel scrolls a horizontal strip of white cards: identity statement over a yellow circle, giant “Craft”/“Projects” letterforms cut across cards, a pixel-hand cursor card, handwritten “Field Notes”, a yellow manifesto card (“Make it fast. Make it beautiful…”). A ruler/minimap at the top tracks position. Phone keeps the horizontal strip (document width 2994px at a 390px viewport; intentional). [sheet](captures/sheet-rauno-d.jpg)

**Study/adapt:** the combination of a compact readable identity and unusually careful interactive details. Keep the straightforward résumé path, then let an interested visitor explore engineering work. A chapter index can provide the orientation function of a minimap without requiring a spatial page.

**Techniques:** transform-based DOM positioning, animated SVG/CSS, small React state and clipboard feedback would be enough for a local adaptation; no reason to add WebGL to reproduce a DOM effect.

**Fit/cost:** high for feedback consistency and restraint; high cost for the horizontal card strip and its accessibility. Seen: vertical wheel drives a horizontal strip, with a ruler minimap at the top; on phones the strip stays horizontal. Transfer the minimap-as-ruler idea and the small-detail care, not the horizontal page.

## 6. Stas Bondar

[Homepage](https://www.stabondar.com/), [Cases](https://www.stabondar.com/cases).

**Observed (first pass, DOM):** creative-developer loader, persistent Menu/Home/Cases/Contacts shell, full-screen canvas container; two canvases and one video on home. A long scroll surface changed dimensions at phone width. The Cases route was opened but exposed essentially the same shell, with one canvas. **Project imagery, scene transitions and menu opening behavior were not verified.**

**Seen (headless Chrome screenshots, 17 Nov):** Long blank dark loader, then a wall of small red justified bio text; scroll moves through a particle field with pixel-font “Founders Pass 2”, a framed video/terminal panel, and a large red then white 3D cube whose faces carry award copy (“Nominee Independent of the Year ’25”), with a giant outlined “stabondar” wordmark behind. Phone: loader text and big red wordmark. [sheet](captures/sheet-stabondar-d.jpg)

**Study/adapt:** typography *as* 3D material: the award copy printed on the faces of a scroll-rotated cube, and a giant outlined wordmark as a floor. The memorable part is that the scene carries real credentials (awards), not decoration.

**Techniques:** scroll-synchronized DOM and graphics, a central scene state and scoped transition lifecycle are plausible ways to build such an experience; the site’s actual renderer/library is unknown.

**Fit/cost:** low fit. The opening is a long empty loader followed by an unreadable wall of red text, which is the opposite of the scan-first brief. High cost (canvas-led scroll scene, texture memory, restoration). One small idea transfers: put a real credential (GITEX / IEEE R8 result) on the object you animate rather than on a badge. Do not copy the shell, loader or cube.

## 7. Eduard Bodak

[Homepage](https://www.eduardbodak.com/).

**Observed (first pass, DOM):** large Sans typography, repeated text layers for link/heading treatments, three linked work items, service controls and a next-chapter/work destination. Fifteen videos were in DOM; several media regions reported missing media in this session. Hero type recomputed from about 90px to 56px at phone width, service statement from about 52px to 32px, project titles from about 52px to 20px; the sticky hero footer was absent from the phone fixed-element sample. A service-control click timed out after scrolling it into view; no disclosure success is claimed.

**Seen (headless Chrome screenshots, 17 Nov):** Warm cream ground, centred “Crafting Websites that Feel Good”, a magenta pixel-cluster mark that animates, a column of black-framed project screenshots, and a project row (“Aardvark → View”) with magenta arrow. Then a black section: service card flanked by fanned pattern cards, “Explore the details of my Work” giant type with an inline image, and a footer whose media stack shuffles. Phone: same cream hero, project cards stacked with name + View. [sheet](captures/sheet-bodak-d.jpg)

**Study/adapt:** consistent text-roll feedback, a bounded media-led introduction, and thoughtful desktop-to-mobile simplification. One link-roll style across nav and project links can establish continuity more efficiently than many unrelated effects.

**Techniques:** duplicate aria-hidden text inside an overflow-hidden label, CSS translate transitions, sticky CSS media with a scoped GSAP timeline if needed. The source stack is unverified.

**Fit/cost:** strong for typographic control and media hierarchy; low for label motion, medium for sticky composition. Reserve 3D-looking CSS for one moment. Autoplaying a collection of videos and large masks would increase decode/compositing cost; posters and viewport pausing are necessary.

## 8. Corentin Bernadou

[Homepage](https://corentinbernadou.com/).

**Observed (first pass, DOM):** Featured Works/Archive/About links, compact identity/role, an edition/reference treatment, repeated sets of six project titles, a fixed canvas and a grid-toggle control with Alt+G hint. Phone-width DOM removed the grid control and availability/contact copy, reduced the exposed project set and retained the main destinations. A preloader stayed at 0% in captured states. Huge scroll dimensions plus repeated content suggest looping-gallery machinery, but actual motion was not visible.

**Seen (headless Chrome screenshots, 17 Nov):** (Retry with certificate errors ignored; first run failed with `ERR_SSL_PROTOCOL_ERROR` in Chrome while curl succeeded.) Near-black page, huge orange-red “FW” letters bottom-left, a rotating 3D Rubik-style cube whose faces are project images, and a dense right-hand index column of project titles; small metadata top-left. Grid toggle not exercised. [sheet](captures/sheet-inter-b.jpg)

**Study/adapt:** an archive with consistent project titles and a focused selected-work viewer; desktop hover selection and phone explicit next/previous controls are a useful study target. For your portfolio, this should be an alternate project browser beneath a conventional list.

**Techniques:** duplicated track content, virtualized/looped index state, optional WebGL image planes are plausible; a finite DOM list and sticky image is much cheaper.

**Fit/cost:** medium for an engineering archive; high for the WebGL cube and infinite list. Seen: the cube rotates with scroll while the dense right-hand index scrolls past, and the phone layout keeps the index. Strong identity from one huge two-letter mark plus one object. For zg0ul the transferable part is the dense, always-visible index; the cube is not. Infinite scroll complicates history, keyboard focus and orientation.

## 9. Arnaud Rocca

[Homepage](https://arnaudrocca.fr/), [Project index](https://arnaudrocca.fr/projects/).

**Observed (first pass, DOM):** an AR home link, Index/About links, loader and one home canvas. The project index was opened but yielded only navigation, without a useful readable work listing in this session. Desktop/phone viewport sizes changed; the visual project experience remained inaccessible.

**Seen (headless Chrome screenshots, 17 Nov):** Thin progress line loader → full-bleed project media (video/3D) with a centred thin uppercase title (“MAI LAN – PUMPER”, “PIXEL ARENA”, “PANAMÆRA”, “ADIDAS OZWORLD”). Each wheel step advances to the next project; the title resolves letter by letter (scramble/fade), roman numeral counters and segmented progress bars sit at the bottom. Phone: stacked name + media + description, ordinary scroll. [sheet](captures/sheet-arnaud-d.jpg)

**Study/adapt:** one project per viewport, full-bleed media, a thin centred title that resolves letter by letter, roman-numeral position and a segmented progress bar. The progress bar is the clever part: you always know where you are in the reel.

**Techniques:** a similar shell is ordinary semantic HTML; any graphics-led display would need scene state and conventional links outside the canvas. No exact library, shader or scroll choreography is attributed to this site.

**Fit/cost:** medium-low fit. A wheel-driven reel takes control of scroll and hides everything but one project, which is fine for a director’s reel and wrong for a recruiter scan. Transfer the segmented progress indicator (used as the ruler in the zg0ul cutaway) and, at most, a title resolve on case-study heroes. Low cost for those; high for the full-bleed WebGL reel. Phone falls back to an ordinary stack, which is the right call.

## 10. Laxspace / Lax Chee

[Portfolio](https://www.laxspace.co/).

**Observed (first pass, DOM):** concise designer/developer role, indexed project titles with discipline labels, a work/code selection shell, one canvas and one video. Desktop DOM included points/FPS plus Orbit and Rewind keyboard hints and a sandbox destination. Phone-width DOM omitted those sandbox controls, retaining the work index and labels. The initial splash remained in DOM. Exact selection, orbit, rewind and touch gestures were not visually verified.

**Seen (headless Chrome screenshots, 17 Nov):** Black “LAX SPACE.” splash → light grey stage with a 3D roll of film/tape printed with project screenshots, soft shadow, “DESIGN ——— CODE” footer slider, top-right Points/FPS/Orbit/Rewind HUD, “View My Sandbox” thumbnail. Scrolling did not change the composition (interaction is drag/orbit). Phone: same roll + “View Works” button. [sheet](captures/sheet-laxspace-d.jpg)

**Study/adapt:** clearly separate an optional experiment from the professional work index. A person’s range can be expressed by disciplined project labels and a shared art direction, rather than more skill badges.

**Techniques:** conventional stateful project selector plus an isolated WebGL scene; optional replay/timeline state for an experiment. This is an implementation hypothesis.

**Fit/cost:** good structural lesson for concept C: a single object (a roll printed with real project screens) plus a clear DESIGN/CODE switch and an opt-in sandbox. Scrolling does nothing; the object needs drag, so phone visitors get only a static roll and a “View Works” button. High cost for a comparable sandbox. Do not adopt the FPS/points HUD as navigation.

## 11. Samuel Lopez / Samuhlo

[Portfolio](https://www.samuhlo.dev/).

**Observed (first pass, DOM):** large per-letter name structure, front-end role, Home/Logs/Contact links, direct email/socials, one canvas and a pulsing loader. At phone width the role recomputed from about 43px to 20px, and the desktop nav labels were absent from the visible-layout sample. No project sequence was exposed on the captured homepage. Canvas output and loader exit were unverified.

**Seen (headless Chrome screenshots, 17 Nov):** Cream ground, heavy black “SAMUEL LOPEZ” collapses on scroll into “.SAMUhLO” with a yellow hand-drawn “h”; the role line gets scribbled out and replaced with handwritten “FRONT BACK DESIGN / AI BRAND UX/UI”. Next section: centred bio with hand-drawn yellow underlines, strike-throughs, hearts and a circled “Come say hi!”. Phone: same marks, then a big “PLAYGROUND” heading. [sheet](captures/sheet-samuhlo-d.jpg)

**Study/adapt:** a strong typographic identity with a minimal route set; use only one short name treatment and a visible role sentence. For zg0ul, put selected engineering work on the same page rather than making visitors search for proof.

**Techniques:** CSS staggered spans or masks can provide the typography without a scene renderer. The existing LetterRise already covers much of this capability. A WebGL layer would need a clear content purpose to justify it.

**Fit/cost:** high fit as a *personal annotation* reference and low cost: the hand-drawn strike-through/re-label of the role and the marked-up bio are plain SVG strokes over text. This is what inspired the zg0ul engineering-callout motif (leader lines and dimension ticks instead of handwriting). The name collapse is one gesture, done well. Keep one accessible heading; decorative marks aria-hidden.

## 12. Henry Heffernan

[Portfolio](https://henryheffernan.com/).

**Observed (first pass, DOM):** a detailed BIOS-style startup narrative, texture/audio resource loading log, a START control, two canvases and two videos. START was clicked successfully at the automation level, but the subsequent immediate DOM still showed startup text; launch into the rendered world was not visually confirmed. Phone-width resizing produced inconsistent retained dimensions in captures, so this cannot establish a current mobile layout defect.

**Seen (headless Chrome screenshots, 17 Nov):** Black screen with a bordered monospace “Henry Heffernan Portfolio Showcase 2022 — Click start to begin” box. Clicking START in headless Chrome did not advance in 15s. Phone shows a “best viewed on a desktop” warning in the same box. **Rendered world still unverified.** [sheet](captures/sheet-inter-b.jpg)

**Study/adapt:** a coherent object/metaphor can organize an entire experience. Study how a physical or nostalgic object creates understandable navigation, and how visitors recover conventional contact/work information. The full desktop environment remains unverified here.

**Techniques:** comparable work requires 3D assets, textures/lighting, camera choreography, audio policy and screen/UI interaction. Exact site stack is unverified.

**Fit/cost:** strong lesson in conceptual unity, poor default recruiter path. Very high cost relative to an editorial portfolio, with significant asset transfer and rendering work. An optional SARAB/Wall-Crawler object could be relevant later, but do not reproduce a retro OS, BIOS sequence or forced START gate. Phone and desktop recordings are needed to study navigation beyond startup.

## 13. Gianluca Gradogna

[Portfolio](https://gianlucagradogna.com/).

**Observed (first pass, DOM):** only a loading-portfolio layer and progress numbers, including several revisits. No project headings, usable work links, canvas or finished composition appeared in the capture window. The loader fitted both viewport widths. (First pass only; the visual retry below reached the finished site.)

**Seen (headless Chrome screenshots, 17 Nov):** Loads after ~8s on retry. Dark cinematic layout: a white paper card (“Crafting Narrative Through Design.”) over a jungle photograph with “THROUGH THIS LENS” serif title; a project index with big numeral (“02”) and title (“Loro Piana at Harrods”) beside media. Phone: same paper card, then “Oakley Project 2075” with N.01 counter and View More. [sheet](captures/sheet-gianluca-d.jpg)

**Study/adapt:** editorial art direction: a white “paper” card on a dark photographic ground, serif display title, a big project numeral beside media. The project index (“02 Loro Piana at Harrods”) pairs a numeral, a title and one image.

**Techniques:** large photographic media, sticky/stacked cards and a numbered index are achievable in DOM/CSS; the renderer is not established and none is attributed.

**Fit/cost:** medium fit for case-study pacing (numeral + title + one image), low cost. Poor fit for the entry: ~8s of loader before anything readable, the clearest example of the “loading gate” risk in this set. zg0ul should render role, work links and résumé independently of media.

## 14. Brittany Chiang

[Portfolio](https://brittanychiang.com/).

**Observed (first pass, DOM):** semantic identity/role, a desktop sticky profile column, About/Experience/Projects anchors, substantial experience and project descriptions, full résumé/archive links and an accessible skip link. Inter typography; no canvas or video on home. Clicking Experience updated the URL hash; the immediate scroll sample was still near the beginning, so completed smooth-scroll timing was not measured. At phone width the profile became non-sticky, desktop anchor navigation disappeared and section headings became sticky labels; name type reduced from 48px to 36px.

**Seen (headless Chrome screenshots, 17 Nov):** Navy split layout as described; confirmed a large soft radial cursor spotlight following the pointer, and hovered experience/project rows lift onto a lighter panel with teal title. Phone: linear stack with sticky section labels. [sheet](captures/sheet-brittany-d.jpg)

**Study/adapt:** recruiter-readable hierarchy, visible ownership/outcomes, stable section orientation, link/focus feedback and a compact archive. This is the best structural counterweight to the experimental references.

**Techniques:** semantic HTML, CSS sticky/responsive layout, IntersectionObserver for section state, restrained transforms/transitions. Keep actual anchors operational without JavaScript.

**Fit/cost:** very high information-architecture fit; low–medium cost. Use the clarity principle, not the familiar navy/teal split-layout aesthetic. zg0ul needs larger real work imagery and one signature engineering narrative to avoid becoming a derivative text résumé. Preserve keyboard readability instead of importing pointer spotlight decoration.

## Supplementary resources: specific shortlist

These pages were opened and their live catalogue/article text read. Embedded demo playback was not visually reviewed. Catalogue descriptions are starting points, not production acceptance evidence.

| Resource | Specific material found | Transfer to zg0ul | Cost / caution |
|---|---|---|---|
| [Codrops Hub](https://tympanus.net/codrops/hub/) | Accessible WebGL Text; Grid To Full Preview; On-Scroll SVG Mask Transitions; Scroll-Driven SVG Map Animation | Study semantic DOM paired with graphics; project-cover continuity; an architecture trace drawn as SVG | Medium–high. Keep the relevant technique, not the demo’s art direction. Check each source’s license and keyboard/reduced-motion behavior. |
| [Osmo](https://www.osmo.supply/) | Scaling Media on Scroll (Sticky), Scroll Ruler, Step-by-step Timeline, directional navigation and button resources | A bounded product-to-system scene, useful chapter position, consistent label/hover movement | Low–medium for selected DOM patterns. Membership/source access not assumed; no purchase made. A 3D card tornado is unrelated to your content. |
| [React Bits](https://reactbits.dev/) | Source-copy installation and TS/CSS/Tailwind variants; catalogue includes cursor, text and 3D/background effects | Inspect source for one useful primitive only; the existing CSS can already cover most text/hover needs | Variable. Source-copy does not guarantee zero dependencies inside a chosen component. Avoid ambient blobs, auroras, glow and a collection of unrelated widgets. |
| [Olivier Larose tutorials](https://blog.olivierlarose.com/tutorials) | Mask Section Transition; Sticky Footer; Perspective Section Transition; Next.js Page Transition Guide | CSS sticky composition; limited screenshot masks; understand historical App Router transition difficulties | Low–medium for sticky/mask; high for router hacks. Several tutorials are dated 2024; adapt to current Next/React, never copy old routing workarounds blindly. |
| [Motion examples](https://motion.dev/examples) | Layout, navigation, scroll, gesture and page-transition categories | If needed: an interruptible disclosure/filter layout; one touch gesture with equivalent buttons | Low–medium. Some source is paid; examples are not a reason to add an overlapping animation owner. Native view transitions already cover the route morph. |

## Primary technology verification

- [GSAP ScrollTrigger docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) confirm timeline-linked scrub, pin, refresh and lifecycle APIs. Use a single scoped scene rather than attaching independent triggers to every paragraph. No scroll-snap requirement for the proposed scene.
- [Lenis README](https://github.com/darkroomengineering/lenis/blob/main/README.md) documents explicit GSAP ticker synchronization, anchor configuration, teardown and touch limitations. Current docs include reduced-motion handling; still provide a plain native path and test preference changes. Do not run both autoRaf and a GSAP ticker driver.
- [Motion useReducedMotion](https://motion.dev/docs/react-use-reduced-motion) supports live preference changes; use it only where Motion is already the state-transition owner. CSS media queries remain necessary for CSS effects.
- [React ViewTransition](https://react.dev/reference/react/ViewTransition) documents shared-element boundaries and states that reduced motion must be handled by the application. Preserve the current route integration with a tested normal-navigation fallback.
- [MDN View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API) distinguishes same-document and cross-document transitions. Do not assume a cross-document CSS rule alone handles App Router client navigation.
- [React Three Fiber scaling performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) documents demand rendering, resource reuse and adaptive resolution. Use these for an optional viewer, not a continuously running full-page canvas.

## What the screens changed

Seeing the pixels sharpened five patterns that the DOM pass could not show:

1. **One dominant typographic gesture, at very large scale.** Snellenberg's running name, Samuhlo's collapsing name, Corentin's “FW”, Stefan's sliced intro, Bodak's centred headline. Each site commits to one. zg0ul's current hero splits attention across a letter-rise name, a green halo, a tilted portrait and three bobbing chips.
2. **Work as an index plus media.** Snellenberg, Stefan, Corentin, Gianluca and Arnaud present work as a list of names with a large media stage or a cursor-following preview. Heckel, Bodak and Brittany do use cards or framed media, so cards are not wrong in themselves. But the most memorable work sections in this set are indexes.
3. **One flat, loud accent on a committed ground.** Rauno uses yellow, Bodak magenta, Stas red, Samuhlo yellow and Heckel blue, always used flat. None use glow. zg0ul's green already qualifies if it stops being a halo and a border glow.
4. **Loaders are common and costly.** Seven of 14 gate content: Snellenberg (short “Olá”), Stas, Laxspace, Arnaud, Bruno, Henry and Gianluca (~8s). Only Brittany, Rauno, Samuhlo and Bodak show readable identity and work in the first frame.
5. **Annotation layers make a site personal.** Samuhlo uses hand-drawn marks over the bio; Heckel uses blueprint callouts and dimension lines around the 3D mark. This is the device that maps best to a mechatronics engineer: engineering-drawing callouts (leader lines, dimension ticks, part labels) drawn over real product UI. The proposal adopts it as the zg0ul motif.

## What remains

- Henry Heffernan beyond START and Bruno Simon's driving world: still need a recording from you if either is important to you.
- For any transition we copy the *timing* of (Arnaud title resolve, Stefan media swap), a 10-second screen recording beats frame inference. Snellenberg's handoff is now captured as frames.
- Not captured anywhere: mobile menu open/close, Back from a case, keyboard focus styles. Bodak's link-roll hover showed no visible change in frames. Composition and structure are now verified from screens.
