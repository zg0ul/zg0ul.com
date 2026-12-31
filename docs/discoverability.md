# Discoverability: how the site is found, and how to keep it that way

How zg0ul.com presents Mohammad Zgoul to search engines and AI assistants, what
each piece does, and the rules for changing it. Decided 2026-12-04, updated
2026-12-29 for the Arabic pages.

## What is in place

| Piece | Where | Status |
|---|---|---|
| One canonical per page | `pageMeta()` in `src/lib/og/meta.ts`, with the English/Arabic pair | Established practice |
| Indexing | On unless a build is local or a preview (`next.config.ts`). `PORTFOLIO_PHASE` defaults to `current` | Project rule |
| Share images per page | `src/app/opengraph-image/`, `src/lib/og/card.tsx` | Established |
| JSON-LD graph | `src/lib/seo/jsonld.ts`, rendered by `components/site/JsonLd.tsx` | Established (schema.org, Google ProfilePage) |
| robots.txt | `src/app/robots.ts` | Established |
| sitemap.xml | `src/app/sitemap.ts` | Established |
| llms.txt | `src/app/llms.txt/route.ts` | **Experimental**: Google Search ignores it; no assistant promises to read it |
| Regression check | `pnpm seo:check` (`scripts/seo-check.mjs`) | Project tooling |

### The entity model

Every public page carries `WebSite` + `Person` (`https://zg0ul.com/#person`).
`/about` adds `ProfilePage` whose `mainEntity` is that person. Project pages add
`CreativeWork` (author → the person) and a `BreadcrumbList`.

The person node uses `content/identity.json` for names, role and employer, and
`content/profile.ts` for school, skills and `sameAs` (`contact.profiles`).
`identity.json` is a copy from Identity-OS: change it there, never here,
and leave its `projects` out when copying. **Never hand-write a fact into the JSON-LD.**
Structured data that claims more than the visible page is a Google spam-policy
violation, and it is how a site starts telling assistants things that aren't
true.

### Crawler policy

Everything is allowed except `/admin` and `/api/`. That includes:

- **Search crawlers**, which decide whether the site can appear in answers:
  Googlebot, Bingbot, OAI-SearchBot (ChatGPT search), Claude-SearchBot,
  PerplexityBot. These must always stay allowed.
- **Training crawlers**: GPTBot, ClaudeBot, Google-Extended, CCBot. Allowed on
  purpose (decision D1): the site is public, and models trained on accurate
  facts answer questions about Mohammad better without a live search. To opt
  out later, add a `{ userAgent: "GPTBot", disallow: "/" }` group per bot. That
  stops future training only, not models already trained, and does not affect
  search visibility. Google-Extended does not affect Search or AI Overviews.
- **User-initiated fetchers** (ChatGPT-User, Claude-User) act for a person who
  asked about a page. robots.txt may not apply to them.

## Rules for changing the site

1. **New public page**: export `metadata = pageMeta(title, description, path)`
   (or return it from `generateMetadata`), in English and under `src/app/ar`.
   Add the URL to `sitemap.ts`. Exactly one `h1`.
2. **Projects**: the private dashboard (the CMS) decides what is public, and all project text
   lives there, never in this repo. Arabic text is optional
   there. Without an Arabic article, `/ar/projects/[slug]` shows Arabic menus around the
   English text, points its canonical at the English page and stays out of the sitemaps.
   With one, it is paired with the English page and listed.
   `/preview` and `/ar/preview` draw unpublished drafts for the dashboard. They are never
   indexed, and only the dashboard may frame them.
3. **Profile changes**: edit `src/content/profile.ts` for the profile and structured data.
   For the résumé, edit `src/content/resume.json` (Arabic: `resume-ar.ts`), then run
   `node scripts/render-public-resume.mjs` to update the PDF file and check its page breaks.
4. **Headings animated with `LetterRise`** already contain real spaces. Don't
   build a new letter-split heading without them: crawlers read text content,
   not `aria-label`.
5. **Before merging** anything that touches metadata, routes or content:
   `pnpm build && pnpm start -p 3100` and in another shell `pnpm seo:check`.
   It fails on wrong canonicals, duplicate titles, conflicting robots metas,
   broken JSON-LD, non-200 sitemap URLs and spaceless h1s. It warns on
   project descriptions under 50 characters (fix those in the dashboard).
6. **Links page** (`/links`, the link for social bios): apps and links are edited
   in the dashboard (Portfolio, then Links page) and read from its `/public/links`.
   The logo beside a link comes from its address, in `SiteIcon.tsx`. A new public
   profile also belongs in `contact.profiles` (`src/content/profile.ts`), which
   feeds `sameAs`.
7. **Removing a page**: add a permanent redirect in `next.config.ts` and drop
   it from the sitemap. Never list a redirecting URL in the sitemap.

## Knowledge base → site publishing (design, not built)

The private knowledge base (the zg0ul MCP) is the most detailed record of
Mohammad's work. The site must never read from it at runtime, and nothing
marked `private` or `public-candidate` may reach the site automatically.

The intended flow keeps a human gate and no new infrastructure:

1. A note is promoted to `public` in the knowledge base by Mohammad, by hand.
2. An agent drafts the site change from that note: a `profile.ts` edit (for
   facts) or a case-study Markdown body (for projects), citing the note ID and
   revision in the PR description.
3. Mohammad reviews it as a normal pull request on this repo. Project case
   studies are pasted into the dashboard's editor, which is the only place
   that can change them.
4. `pnpm seo:check` runs before merge.

Why not sync automatically: the site's claims are public and permanent (caches,
archives, model training), while knowledge-base notes are drafts with
`inferred` verification. A human gate per change is cheap at this volume (a few
changes a month). Revisit only if that volume grows by an order of magnitude.
The MCP server is never exposed to the site or to crawlers.

## Off-site work that matters more than any of this

- Keep the same name, photo, title ("Full-Stack Engineer") and link to
  zg0ul.com on GitHub, LinkedIn, X, YouTube and Instagram. Consistency across
  profiles is how search engines and assistants connect them into one person.
- Google Search Console: verify the domain, submit the sitemap, watch
  "Pages" for excluded URLs.
- Bing Webmaster Tools: import from Search Console. Bing's index feeds
  ChatGPT search and Copilot.
- An assistant not mentioning Mohammad is not evidence of a bug here. Answers
  depend on the assistant's index freshness, the question, and how many other
  sites link to zg0ul.com.
