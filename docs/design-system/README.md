# zg0ul design system

**This folder is the source of truth** for the brand: any agent or person working on the site reads it first.
`tokens.json` holds every token (colour per theme, type, spacing, radius, shadow); this file holds the rules.
The values are mirrored from `src/app/globals.css` and `src/app/styles/site.css`. If you change a token there, change it here in the same commit.
A visual version lives in a private Claude Design System artifact (https://claude.ai/artifact/H42mTLJ3Bvi4cC13bdZs62), owner-only and secondary to this file.

Logo files: `src/components/site/ZMark.tsx` (paths, the `<Z>` mark and the full `<zg0ul>` wordmark) and `public/z-logo.png`.

---

zg0ul is Mohammad Zgoul's personal brand: a full-stack engineer who builds web platforms, mobile apps and the AI inside them. The identity is a dark "night" ground with one green, oversized tight display type, and an ordered-dither pixel motif. Images and headlines resolve out of green pixels into sharp form. It is meant to read as an engineer's portfolio that ships, not a template.

## Content fundamentals

- **First person, plain and short.** "Software engineer. I build web platforms, mobile apps and AI tools." Speak as Mohammad (I, my), and address the reader as you only in calls to action.
- **Headlines are short statements that end with a full stop.** Real heads: "Things I've built", "Where I've worked", "Three habits.", "On the podium.", "Shipping, lately.", "What I reach for.", "From the database to the pixel.", "Let's build something good." Use sentence case. No exclamation marks.
- **Buttons are verbs plus an object:** "See my work", "Download résumé". At most one arrow, and only on the primary button.
- **Show facts, not adjectives.** Prefer a real number, stack or result to "passionate", "innovative" or "cutting-edge". No emoji. No filler stats.
- **Labels are metadata only** (`label`: role, year, source). Never use them for decoration or as numbered eyebrows like 01/02/03.

## Visual foundations

### Colour
- Night is the default. Use `background` as the ground, `surface` → `surface-2` → `surface-3` for raised planes, and `line` / `line-strong` for edges. Depth comes from planes and hairlines, not soft shadows.
- Text has four levels: `foreground` (heads and emphasis) → `body` (reading) → `dim` (ledes, labels) → `faint` (dates, captions). In a lede, set the key nouns in `foreground` and the rest in `dim` (see the hero).
- `neon` is the only brand hue. Spend it on one thing per view: the primary button, the active nav underline, a kicker, the focus ring, the mark, and the dither cells. Never use it for large text blocks or body copy.
- **Light band.** A section with `data-tone="light"` switches to the Light theme. `neon` darkens to `#2c6e27` there because the bright green fails on white. Use one band at most per page, as a change of pace. It is not a site-wide light mode.
- **The switch is a 0.6s fade through the ground.** The canvas fades the page ground; content dips to 10% opacity and back; every colour token swaps once at 0.3s, while content is nearly hidden. Never interpolate the colour tokens: text and ground cross at grey-on-grey mid-fade, and interpolating inherited tokens restyles the whole page every frame (in WebKit, ~20% of the switch's frames ran slow).
- `destructive` appears only in admin and only next to a word. The admin app also uses a legacy dark-only ramp (`navy-*`, `teal-*`, `blue-*`, `text-*`, `dark-*` in `globals.css`). It is not part of this brand, so never use it on the public site.
- Selection uses `neon-4` with `neon-10` text on night, and `#2c6e27` with `#fafafa` text on the light band.

### Type
- **Chakra Petch's base weight is 500**, not 400: its 400 strokes are too thin for 13–15px text on the night ground. Headings use 600–700.
- **Chakra Petch is the brand face, used for everything:** headlines, UI, nav, buttons, chips, kickers, labels and metadata. Its chamfered corners echo the cut brackets of the `<Z>` mark, which is why it was chosen. Weights 400–700 only (no 800+).
- **Bai Jamjuree sets long-form reading** (`prose`): case-study paragraphs and lists only. It comes from the same foundry as Chakra (Cadson Demak) and has the same angled terminals, softened for comfort over 1,500 words. Never use it for headings or UI.
- **Geist Mono is for code only** (`code`). Labels and metadata are no longer mono.
- Display sizes are fluid `clamp()` values. The token holds the maximum and the usage note holds the clamp. Display line-height is 0.86–1.08 and tracking is −0.03 to −0.045em. Chakra wants less negative tracking than a grotesk; past −0.045em its cut corners start to collide.
- Keep `hero`, `statement` and `section` to two or three short lines. Break lines on purpose (the `lines` prop), never by accident.
- `label` is the only uppercase style (0.06em tracking). Everything else is sentence case. Number columns use `tabular-nums`.
- All three faces load from Google Fonts via `next/font/google`.

### Shape, space and layout
- **Every control is a pill** (`radius-pill`): buttons, pills, tags, chips and the nav. Media gets large radii (`radius-figure` 16 → `radius-media` 24 → `radius-portrait` 28), and the radius grows with the element.
- Content sits in `wrap` (1248px) with a fluid gutter from `gutter-min` to `gutter-max`. Sections breathe at `section-y`.
- Touch targets are at least `control-md` (44px). Primary buttons are `control-lg` (52px).
- Design phone-first. Every composition must work at 360px before it scales up. Editorial splits are 7/5, for example the toolbox drum and selected work.
- Shadows are only for things that float over content: `shadow-lift` (scrolled nav), `shadow-float`, `shadow-stage`, `shadow-portrait`. Cards on the ground get a `line` border, not a shadow.

### Signature: the dither
- An ordered 4×4 Bayer dither in `neon` is the brand's texture. Images (DitherReveal) and display headings (ResolveHeading) start as coarse green cells and dissolve cell by cell into the real image or type in about 1s.
- The real content is always underneath. The canvas is decoration, so the page reads fully without JS and under reduced motion.
- Use it to reveal and never as a static background pattern. Apply it to at most one hero heading per page plus the media that earns it.
- **The field frames content; it never sits under reading text.** Contrast numbers aren't enough: even dark cells that pass 9:1 make a paragraph feel noisy. Sections with body copy set `data-dither` 0.15–0.3 (mostly clear, with an occasional drifting blob). Heroes and the contact band run at 1–1.2. The bright green tier only appears at ≥ 0.85, because text over it drops to 1.4–2.6:1. The faint one-dot-per-cell floor is cut in the shader, so low intensity means clear ground, not a uniform dot grid. On the light band the cells are only slightly darker than the ground.

### Motion
- Easings: `ease-out` `cubic-bezier(0.2, 0.8, 0.2, 1)` for arrivals; `ease-io` `cubic-bezier(0.7, 0, 0.2, 1)` for wipes and underlines; `ease-nav` `cubic-bezier(0.16, 1, 0.3, 1)` for nav state.
- Signature moves: LetterRise (each letter rises from 0.5em, rotateX −75°, blur 10px → sharp, 0.95s, staggered 0.045s); the dither resolve; the `<Z>` mark drawing in by clip-path (0.9s `ease-io`); the nav underline wiping in from the left (0.45s); the button arrow nudging 4px on hover; buttons pressing to `scale(0.97)`.
- Lenis provides smooth scroll, and the work stage pins on scroll. Hidden "before" states apply only under `html.js`. Everything is complete at rest and turned off under `prefers-reduced-motion`.
- The motion bar is restrained and physical. Avoid bobbing chips, halo gradients, spotlight cards and infinite marquees.

### States
- Focus: a 2px solid `neon` outline with a 3px offset on every focusable element.
- Primary button: `neon` fill with `background` text. On hover the fill mixes 15% toward white.
- Ghost button: `line-strong` border with `foreground` text. On hover the border and text turn `neon`.
- Tag hover: text goes to `foreground`, and the border goes to `neon` at 50%.
- Live dot (`.ping`): an 8px `neon` dot with a 1.8s expanding halo, used for "Based in …".

## Iconography
- UI icons are lucide-react at stroke 2.2 and 16px (`ArrowRight` on the primary button). Use outline style only, in the text colour.
- Tool and technology logos come from the repo's `TechIcons` set and `public/assets/icons`. They are shown as chips (`chip` text on a 12% tint of the tool's own colour with a 30% border) or as words in the toolbox drum.
- Social and store buttons on `/links` carry that brand's logo from `react-icons/fa6`, in the text colour.
- No emoji, and no icon used purely as decoration.

## Logo
- The nav carries the full `<zg0ul>` wordmark in `neon` (86×30px). On hover or keyboard focus it collapses to `<Z>`: `g0ul` fades out in 0.2s and the right bracket slides in 0.3s (`ease-io`). It also collapses in the compact desktop nav and below 360px, where the full mark doesn't fit. The footer and the 404 use the `<Z>` mark alone.
- The mark is `neon` on night and `background` on the neon or light band. See the Logos group for each file.
- Don't use the degree, the university or other credentials as a visual motif.

## Not synced
- Components (Button, Pill, Tag, SiteNav, WorkStage, CaseStudy, DitherReveal, ResolveHeading, LetterRise) are documented here as rules only. No live component previews were built.
- Font files are not bundled: Chakra Petch, Bai Jamjuree and Geist Mono load from Google Fonts.
- Motion easings and durations have no token family here. They live in this README and in `src/app/styles/site.css`.
