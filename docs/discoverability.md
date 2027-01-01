# Discoverability: how the site is found, and how to keep it that way

How zg0ul.com presents Mohammad Zgoul to search engines and AI assistants, what
each piece does, and the rules for changing it. Decided 2026-12-04, updated
2026-12-29 for the Arabic pages.

The [January search audit](search-audit.md) records the live baseline, verification, release safeguards and 7/28/60/90-day measurement plan. See the [search intent map](search-strategy.md) for project queries, article priorities and link placements.

## What is in place

| Piece | Where | Status |
|---|---|---|
| One canonical per page | `pageMeta()` in `src/lib/og/meta.ts`, with the English/Arabic pair | Established practice |
| Indexing | Indexable in the current phase by default. Known preview hosts have a noindex header. Use the preview phase for all other staging builds | Project rule |
| Share images per page | `src/app/opengraph-image/`, `src/lib/og/card.tsx` | Established |
| JSON-LD graph | `src/lib/seo/jsonld.ts`, rendered by `components/site/JsonLd.tsx` | Established (schema.org, Google ProfilePage) |
| robots.txt | `src/app/robots.ts` | Established |
| sitemap.xml | `src/app/sitemap.ts` | Established |
| llms.txt | `src/app/llms.txt/route.ts` | **Experimental**: Google Search ignores it; no assistant promises to read it |
| Regression checks | `pnpm seo:test` and `pnpm seo:audit` (also available as `pnpm seo:check`) | Local examples and HTTP crawl |

### The entity model

Every public page carries a WebSite and a Person identified by `https://zg0ul.com/#person`. About adds a ProfilePage about that person. Each projects index is a CollectionPage. A case WebPage points to a BreadcrumbList and a localized TechArticle written by Mohammad. Both languages point to the same underlying work at the English URL with the fragment `#work`. The article has an author. The work credits a contributor because some projects involved a team. The dashboard version uses the displayed categories to choose a specific type for games and software. Other projects remain CreativeWork.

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
2. **Projects** live in the publishing system. Keep all project copy and article fixtures out of git. On the dashboard version, publish the product name, URL slug, summary, body, cover, categories and technologies. The first complete sentence of the summary can supply the title topic. Write a natural standalone phrase of 12–68 characters without repeating the name. The fallback uses the first two named technologies. The whole summary supplies the description. The H1 stays the product name.
   - Include a specific decision, its constraint and a verified result or limitation. Describe images and keep a relevant link to another published case where it helps the reader. Check both the link and its language.
   - Give Arabic its own summary and article, and keep the product name when appropriate. Only a complete pair gets reciprocal alternates, English x-default and two sitemap entries. Until then keep the English canonical. The legacy English-only reader cannot publish translations.
   - Check the draft preview, publication state, count on both indexes, related card, English/Arabic URL pair, share image, sitemap timestamp and any corresponding résumé `caseSlug`. A slug on an existing résumé entry only adds a link if the case is published. The project catalog is never built from résumé entries.
3. **Profile changes**: edit `src/content/profile.ts` for the profile and structured data.
   For the résumé, edit `src/content/resume.json` (Arabic: `resume-ar.ts`), then run
   `node scripts/render-public-resume.mjs` to update the PDF file and check its page breaks.
4. **Headings animated with `LetterRise`** already contain real spaces. Don't
   build a new letter-split heading without them: crawlers read text content,
   not `aria-label`.
5. **Before merging**, run `pnpm seo:test`, the project checks and a production build. Against the running current-phase server use `pnpm seo:audit http://127.0.0.1:3100`. The old `pnpm seo:check` command runs the same audit. It fetches the public inventory, both indexes, HTML, local assets, sitemap, robots and error paths. It sends no forms and does not run page scripts. Supply a second argument with the path to an independent JSON array of published rows when a fixture server disables the API. Keep snapshots ignored. Failure returns a nonzero exit code. The HTML parser ships with the pinned Next version. Verify that import on upgrades.
6. **Links page** (`/links`, the link for social bios): apps and links are edited
   in the dashboard (Portfolio, then Links page) and read from its `/public/links`.
   The logo beside a link comes from its address, in `SiteIcon.tsx`. A new public
   profile also belongs in `contact.profiles` (`src/content/profile.ts`), which
   feeds `sameAs`.
7. **Removing a page** requires dropping it from incoming links and the sitemap. Use a permanent redirect only for an equivalent successor. Return a real 404 when there is none.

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
- Bing Webmaster Tools: import from Search Console. Review Bing and Copilot coverage there. Check OpenAI crawler access separately.
- An assistant not mentioning Mohammad is not evidence of a bug here. Answers
  depend on the assistant's index freshness, the question, and how many other
  sites link to zg0ul.com.
