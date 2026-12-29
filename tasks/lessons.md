# Lessons

## 2026-12-29 — Refreshing a page also throws the old one away

`revalidateTag(tag, { expire: 0 })` and `revalidatePath` drop the stored pages. If the data source then fails before each page is visited again, every one of them answers 500, the home page too. "The site keeps its last good pages" is only true for the timed refresh. `getProjects` therefore remembers the last good list. Test an outage straight after a refresh, before any visit.

## 2026-12-29 — Project text belongs to the CMS, never to the code

I put 17 projects' text in source files, including eight unpublished ones, and committed it to a branch of this public repo before Mohammad knew. If the CMS lacks a field (Arabic text, a project not uploaded yet), show less and say so. Never fill the gap from the code. Saved copies for tests count too: they went into the PR and had to come out again.

## 2026-12-29 — Back is not a link, and it was never tested as one

React skips page transitions for the browser's Back and Forward buttons, so the work page replayed its entrance from blank. The old "back button" check only looked at the final state. Record every frame after `history.back()`. Three traps: Next keeps `template.tsx` mounted between `/projects` and `/projects/[slug]`; a `popstate` listener added in an effect runs after the router's, even with capture; CSS smooth scrolling animates the browser's scroll restoration.

## 2026-12-29 — A cursor can't be chosen from a picture

I picked a logo bracket from a drawing and Mohammad found it too big and didn't like it. Match the system arrow's size first, and give him a page where each option is live under his own mouse.

## 2026-12-29 — Measure text over a moving background

Mohammad circled "01 — Selected work" crossing the bright horizon on a phone. I had checked the hero at rest at 15 sizes and missed what happens between two scroll positions. Any background that moves or stays while text scrolls needs a scripted scroll that counts bright pixels behind each word, in both languages, on phones and with reduced motion. That check then found an Arabic counter, a carousel counter and a phone button that looked fine in the screenshots I had picked.

## 2026-12-12 — Mobile section boundaries and project browsing

Check the scroll from the last visible item into the next section, not just the opening viewport. On small screens keep one project in view with explicit navigation instead of replacing a pinned experience with a long stack.

## 2026-11-13 — Redesign directions missed the brief

**What happened:** Turned "I prefer mobile engineering the most" into the whole visual concept (phone frames, home-screen launcher, "every app is mine"). User rejected it as too mobile-focused and the copy as needy/possessive.

**Rules:**
- A stated preference is not a brand concept. The user asked for "does a lot, has ideas, jack of all trades"; mobile is one line in the bio, not the page's theme.
- Don't generate more variants when the user is unsure. Ask what they pictured first, then mock.
- Copy: no chest-thumping or ownership claims ("I built all of them", "mine"). Let the work speak; keep the tone understated.

## 2026-11-13 — "Refined" redesign read as basic

**What happened:** After the mobile miss, overcorrected into a clean, safe redesign (stripped all decoration, no motion). User liked it but said it felt basic next to personality-driven portfolios on X (animations, gimmicks, fun interactions).

**Rules:**
- For a personal portfolio, "refined" still needs 2–3 signature interactions. Removing gimmicks requires replacing them with better ones, not nothing.
- Tie the gimmicks to who the person is (CV work → vision-mode hero; 70 wpm → typing race), so the personality stays on-brief.
- When the user can't picture it ("can we experiment?"), ship small playable prototypes side by side and let them pick, rather than asking more abstract questions.

## 2026-11-13 — Interactive gimmicks also missed

**What happened:** Built 4 playable gimmicks (vision HUD, type race, ⌘K eggs, hover list). User rejected all: too nerdy/gimmicky, wrong kind of motion. What they meant by "animations/fun" = rich animated bento + scroll storytelling (smooth, visual), not mini-games or tech jokes.

**Rules:**
- "Personality/animations" from a non-designer usually means visual motion polish (scroll reveals, pinned sections, animated bento, springy hovers), not interactive toys. Ask which before building.
- After two misses, stop mocking: get real reference sites first (user's or found), have the user react to those, then design.
- Avoid inside-jokes and dev-humor easter eggs unless the user asks for them.

## 2026-11-13 — Found references also rejected

**What happened:** Curated 6 well-known portfolios (Snellenberg, Larose, JS Mastery bento, Magic UI, Emil, Rauno). User: "i don't like any". Fourth miss in a row; every round was my taste guessing at theirs.

**Rules:**
- Picked references are still guesses. The only reliable signal is the user's own examples: the actual X posts/sites that triggered the request. Ask for those before anything else.
- When a user rejects everything, ask for one concrete artifact they *do* like (link, screenshot, even a non-portfolio site/app), not more abstract preference questions.
- Confirmed: the user's own reference (coworker's assoli.site) unlocked it. What they meant by "personality" = a cohesive identity (one accent, a display font, an intro moment, a custom cursor, one consistent motion language), not gimmicks. Borrow the recipe, not the look, especially when the reference is a coworker's site.

## 2026-11-13: Static screenshots missed interaction bugs

**What happened:** Verified the redesign with full-page screenshots only. User found: pages landed mid-scroll after client navigation (Next + `scroll-behavior: smooth` without `data-scroll-behavior="smooth"`), and the mobile menu opened instantly with no animation while the page still scrolled behind it.

**Rules:**
- Verify interactions, not just renders: client-side navigation from a scrolled position (assert scrollY = 0), open/close every menu/sheet, scroll-lock, Escape, focus.
- Any `scroll-behavior: smooth` on `<html>` in Next.js needs `data-scroll-behavior="smooth"`.
- Mobile overlays: animate open/close, lock background scroll, opaque panel, `inert` when closed.
- Check overriding selectors' specificity (e.g. `html[data-x] .a .b` beats `.a .b[data-y]`).

## 2026-11-14: Caching without invalidation

**What happened:** Switched public pages to ISR (revalidate 300) for speed but left admin writes without `revalidatePath`, offering it as "optional". User edited a case study and the public page kept serving the build-time version (`x-nextjs-cache: HIT`), which looked like the renderer was broken.

**Rules:**
- Any time content becomes cached, wire invalidation into every write path in the same change. Never ship "fast but stale" as the default.
- When "preview looks right, live page doesn't", check cache headers (`x-nextjs-cache`, `Cache-Control`) before suspecting rendering.
- Follow-up: `revalidatePath` didn't clear Next's data cache for the build. A rebuild within the 5-minute window reused the cached Supabase response. Tag third-party-client fetches (custom `global.fetch` with `next.tags`) and call `revalidateTag(tag, { expire: 0 })` on writes. When debugging stale pages, inspect `.next/cache/fetch-cache` (bodies are base64).

## 2026-11-17: Built the concept on the degree, and stripped out ambient motion

**What happened:** Built the redesign motif (engineering-drawing callouts, dimension lines) on the user's mechatronics degree. User: mechatronics is irrelevant, only what they studied; they are a software engineer. Also the proposal dropped ambient motion (halo, marquee), but the user wants animated backgrounds that make the site feel alive.

**Rules:**
- Identity = software engineer. The degree is a résumé fact, never a theme, motif or visual metaphor (same mistake as the 13 Nov "mobile" miss: one bio line turned into the concept).
- "No gradient blobs" bans that specific cliché, not ambient motion. Replace a banned effect with a better living one; don't remove liveliness.
- Before building a concept on a personal fact, ask whether the user identifies with it.

## 2026-11-17: Automated browser tests wrote to production analytics

**What happened:** Ran Playwright against the local dev/prod servers to verify the redesign. `.env.local` points at the production Supabase project, so every headless visit posted `/api/analytics/*` and inserted real `page_views`/events rows (~200+ before I noticed in the server log).

**Rules:**
- Before automating a browser against a local server, check where its data writes go. Local env here = production Supabase.
- Block side-effect endpoints in every test context: `context.route('**/api/analytics/**', r => r.fulfill({ status: 204 }))`. Never submit the contact form in tests.
- If pollution already happened: tell the user, give an exact cleanup query, and don't run deletes on production myself.

## 2026-11-17: Prototype felt like one page; a section only worked for one project

**What happened:** The approved Motion v3 prototype collapsed the site into one page and hardcoded a "How it's built" story for Searchable Images. User: wants real pages, phone matters as much as desktop or more, and anything per-project must work for every project they upload.

**Rules:**
- A prototype that changes structure must say which real routes each part maps to; don't let a single-file demo imply a one-page site.
- Never ship a section that only works for one hand-picked item when the content comes from a CMS. Make it a content block the owner authors (here: the ```annotate block), or leave it out.
- Design the phone interaction first for every hover effect (here: scroll-centre activation instead of cursor previews), and test phones in WebKit, not only Chrome emulation.

## 2026-11-18: Desktop preview on /projects was off-screen; tests only covered home

**What happened:** The cursor preview is `position: fixed`, but on /projects it sat inside `.hero-in`, whose finished animation keeps `transform: matrix(1,0,0,1,0,0)`. That made the wrapper the containing block, so the preview rendered ~1100px down, off-screen: no images and no cover morph on that page. My checks hovered the home list and measured the phone list, so they never saw it. The user reported it as "there are no images".

**Rules:**
- Portal fixed-position overlays (previews, tooltips, sheets) to `document.body`; any ancestor transform, filter or `will-change` traps them.
- Verify a shared component on every route that uses it, with motion on, not only on the first page.
- When a report can't be reproduced, test the other routes and widths before calling it unreproducible.

## 2026-11-23: Studied a reference's tokens instead of its motion

**What happened:** User shared joinariapp.com as the bar for "nice and unique". I read only its computed CSS (type scale, colors, easing names) and shipped a token-consolidation pass. User: the point was the animations and behavior (header compacting on scroll, how things arrive), and I hadn't actually looked at them.

**Rules:**
- When a reference is about feel, study behavior first: read its JS/CSS for scroll states, intros, reveals, nav and menu transitions, pointer effects. Static tokens are the last thing to copy, not the first.
- If screenshots fail, download the site's scripts and stylesheets and read the motion code; don't fall back to computed styles alone.
- Explain a reference as a recipe (what idea every animation borrows from) before proposing work on the user's site.

## 2026-11-24: Delegated design work shipped regressions; I presented it without a before/after look

**What happened:** Codex agents built the Aria-style motion and readability pass. Lint, build and axe all passed, and I reviewed only their own screenshots of the new branch. User: "it got worse." A side-by-side with `dev` showed why: the dither was erased under every text block (on phones the hero went flat black), the hero name shrank, the hero lede lost its width cap and emphasis contrast, and the pill nav got narrower than the one `dev` already had.

**Rules:**
- No Codex (or other delegates) for anything judged by eye: visual design, motion, typography, readability. Do it myself.
- Before presenting a visual change, screenshot the previous version and the new one at the same scroll positions (desktop and phone) and compare them myself. "Passes lint/axe" says nothing about whether it looks better.
- A fix for one complaint (contrast) must not delete the identity (the living dither). Reduce, don't remove; check the whole page, not the sampled area.

## 2026-11-25: Resolve prototype: scrubbed half-states, loud background, highlighter copy

**What happened:** The "Resolve" prototype scrubbed every transition with scroll, so stopping mid-scroll froze a project half-dithered. The ambient dither sat behind the content and made the text hard to read. The manifesto used a highlighter-marker effect and generic copy ("software people rely on"), which the user disliked.

**Rules:**
- Scroll should trigger a transition, which then plays to completion on a timer. Don't scrub a state change the user can freeze halfway. Continuous motion (parallax, a rotating drum) can stay scrubbed.
- Ambient backgrounds stay out of the reading column: mask them to the edges and check contrast on the widest viewport, not just 1440.
- No highlighter-marker effects. No generic engineer slogans: copy is factual and specific, or it is marked as a draft for the user to rewrite.
- When the user wants "cute illustrations or animations", build them in the site's own visual language (here, dither pixels), not as clip-art.

## 2026-11-26: Round 3 feedback: repetition, roles in "built", hidden head, cream read as dirty, scoped "paper"

**What happened:** The name and the "web, mobile, AI" line appeared in the hero, the Hello section and the
scene labels. Jobs (Goldentik, Maluk) sat in "Things I've built". The pinned stage scrolled the section title
and "All projects" button away. The cream text and cream paper read as "dirty", not warm. The light section
was a scoped block; the user wanted the whole page to change tone as it arrives (like iamsrikanth.com). The
heading resolve eased out, so the dither lingered in a long tail.

**Rules:**
- Read the page top to bottom for repeated facts before presenting; each fact gets one home.
- Projects and jobs are different things: "built" shows only projects.
- A pinned stage carries its own section head (title and actions) inside the pin.
- Neutral whites, not cream, unless the user asks for warmth.
- "Light section" means a page-wide tone change on a fixed clock, same speed in and out, including the
  background canvas and the nav.
- Reveal-style easing is symmetric (ease-in-out); no long tails.
- Before copying a reference's behaviour, read its code: Aria = Lenis (lerp 0.1, fine pointers only),
  nav compact past 28px, pixel birds that react to the pointer.

## 2026-11-26 — A summary of security controls did not teach the flow

- When the user asks to be taught, trace one real request, explain what changes at each boundary, and give them a prediction exercise with feedback.

## 2026-11-26: Scroll jank from a custom property on <html>

**What happened:** The user felt scroll lag. A trace showed ~3s of style recalc per 3s of scrolling: a
progress variable written to <html> every frame restyled the whole document, and the next scroll handler's
getBoundingClientRect forced it synchronously. Lenis makes this worse, since it scrolls from the main thread.

**Rules:**
- Never write per-frame custom properties on <html>/<body>; set them on the element that reads them.
- In scroll/rAF handlers, read all layout first, then write.
- Use IntersectionObserver (a centre-line rootMargin) instead of measuring sections on scroll.
- Don't animate `filter: blur` on scroll; transform and opacity only.
- Profile with a trace on a production build, with a hardware GPU and repeat passes, before claiming smooth.

## 2026-11-29 — The lesson needs to travel as one file

- Inline styling, code excerpts, and essential reference material when the user wants a lesson that opens independently. Keep external reading optional.

## 2026-11-29 — Verify shareable HTML against the intended host

- When the user says they will open a lesson remotely, check the host’s upload contract and verify the exact HTML file. A workspace file link is local.

## 2026-12-04 — A redesign dropped the animated wordmark

**What happened:** The nav lost the full `<zg0ul>` wordmark and its hover collapse to `<Z>` during the Motion v2/v3 redesign; the user had to ask for it back.
**Rules:**
- Before replacing a brand asset or a signature interaction, list what the old one did and keep it unless the user says otherwise.
- Check `git log -S` for the old component when the user mentions something they "already had".

## 2026-12-04 — Testing against a stale production server

**What happened:** `pkill -f "next start"` missed the `next-server` process, so the old server kept serving after a rebuild; chunks 500'd and it even rewrote cached HTML with stale chunk names. Some perf/tone readings came from a broken page.
**Rules:**
- Stop a prod server by port (`lsof -t -iTCP:PORT -sTCP:LISTEN`), rebuild, then start; confirm no 4xx/5xx on chunks before measuring.
- Local `next start` sends HSTS + `upgrade-insecure-requests`; WebKit then forces https on localhost. Use 127.0.0.1 and strip those headers in the test harness.

## Check the PR is still open before pushing to its branch (2026-12-04)
- Pushed the OG-image commit to `design/resolve` hours after PR #3 had merged; it never reached `main` and I reported it as "in the PR".
- Rule: before pushing follow-up work to a PR branch, run `gh pr view <n> --json state`. If merged, branch fresh from `origin/main`, cherry-pick, open a new PR.

## Check what is already indexed before adding content for crawlers (2026-12-04)
- Added a full HTML résumé to /resume for "crawlability"; the owner pointed out the same text was already in HTML on Home and About, and Google indexes the linked PDF on its own. Reverted.
- Rule: before adding page content for SEO, list where that text is already crawlable (other pages' HTML, linked PDFs). Add only what is missing; duplicating it is page weight, not discoverability.
