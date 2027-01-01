# Portfolio search audit · 1 January 2027

**People can reach all published work through HTML. Search engines still have to discover, index and select each page.** A successful response and valid breadcrumbs establish neither indexing nor ranking. The private inspection report answers the indexing question URL by URL. Keep that report and all dashboard field exports out of git.

## Measured inventory

The [sitemap](https://zg0ul.com/sitemap.xml), [English index](https://zg0ul.com/projects), [Arabic index](https://zg0ul.com/ar/projects) and [public catalog](https://dashboard.zg0ul.com/public/case-studies) were read independently. The feed version was 2026-12-31T22:34:47.923Z. This is a dated snapshot. The inventory is generated at runtime.

| Observation | Production | Local code with published feed | Local code with proposed edits |
|---|---:|---:|---:|
| Home advertised count and English index links | 14 / 14 | 14 / 14 | 14 / 14 |
| English project pages returning 200 | 14 | 14 | 14 |
| Arabic cases with independent content and canonical | 7 | 7 | 14 |
| Arabic shells pointing to English | 7 | 7 | 0 |
| Canonical HTML URLs in current sitemap | 31 | 31 | 38 |
| Sitemap pages returning 200 | 31 | 31 | 38 |
| Unreachable case pages from home | 0 | 0 | 0 |
| Canonical cases with name and author alone in title | 21 | 0 | 0 |
| Canonical cases with inline links to other cases | 0 | 0 | 28 |
| Résumé links to case studies per language | 0 | 4 | 4 |
| Case articles explicitly attributed to Mohammad | 0 | 21 | 28 |

The other ten canonical pages are home, work, About, résumé and Links in each language. In production MarkDiff, PasteItLive, suuuperXO, EVChargee, Searchable Images, Searchable Maps and UAE License Plate Detection have their own Arabic articles. The other seven display the English article marked left to right inside Arabic navigation. The 28 article containers yielded 21 distinct article texts. English projects are one or two links from the English home page. All 38 routes are within three links. The selected work section chooses four examples and displays the total of the entire list. The earlier 11/13 comparison did not reproduce. Different cached revisions or publication times are possible, with no historical response pair to establish a cause.

All 31 canonical pages had unique titles and descriptions, a matching absolute canonical, a social image and a single H1. There was no page-level indexing block. No skipped heading levels were observed. The two indexes exposed all cases in ordinary anchors. All 198 image elements across 38 pages had alt attributes. 84 were empty, including thumbnails next to named links and video previews. Attribute presence alone cannot establish descriptive quality. Preserve intentionally decorative alternatives. The editorial pass retains media URLs and revises descriptions where supported. Several older English entries had broad claims and redundant opening headings. Descriptions ranged from 46 to 326 characters. The dashboard drafts lead with the problem or artifact and then explain one concrete decision.

The existing graph identified the person, site, profile, contributor and breadcrumb. The project was also doing the job of the write-up. The new graph separates the localized article from one shared work. The original title often hid the work behind an unfamiliar name. The original next-project link followed date order regardless of subject. These are fixable weaknesses. Low demand, competition, few incoming links, snippet selection and time since publication remain hypotheses. A product listing can be the right answer to a download query. A single search query or a site operator cannot establish coverage.

## Serving path and migration risks

The reference revision is public main `8bd0658d71531ac4682f8817102047a6f9e9f9ee`, verified through GitHub. The older local Insights checkout still reads anonymous Supabase projects. That checkout has unrelated work and cannot be deployed as a replacement for main. The release patch targets the dashboard version. The live server’s exact build hash was not exposed.

Next.js 16.5 App Router generates project paths at build time, accepts new slugs on demand, and refreshes static pages after 300 seconds. The dashboard owns case studies and the Links page. An update calls the existing refresh route, primes media and expires the corresponding data tag. In-process memory can preserve the last complete feed in a warm process. A cold process without data is a different failure mode. No production refresh, edit, submission or analytics call was made by the test harness. Node 24 and pnpm 10.7 build the standalone image. Treat merging to a deployment branch as a potential release.

| Address | Read-only evidence | Decision |
|---|---|---|
| HTTP apex and HTTPS www | 301 to HTTPS apex, then 200 | Keep the existing edge redirects. |
| `/awards`, `/ar/awards`, `/about/` | 308 to matching About anchors or clean path | Keep and test destinations and fragments. |
| Unknown EN/AR project, unknown page | 404 and noindex | Preserve real 404s. Redirect a retired URL only to a verified equivalent. |
| `/resume/pdf` and public PDF asset | Both 200, different file bytes, identical extracted text with pdftotext | Give the dynamic download a canonical Link header to the existing public PDF. Keep both downloads. |
| `/preview` and `/ar/preview` | 200 with noindex meta and HTTP header | Keep drafts excluded. Do not block crawlers from reading noindex. |
| `classic.zg0ul.com` | Home and a project served 200 with apex canonicals | Duplicate delivery exists. Avoid inbound links to the alias. Consider a host redirect only if this alias is no longer needed for the planned split. |
| `new.zg0ul.com` | Root 200 with noindex/nofollow. Sample project path 404 | Do not switch the apex until equivalent deep links return the correct articles. |
| `staging.zg0ul.com` | 503 with a noindex page | No staging content was verified. Known preview hosts now get noindex even with a current build. Build other previews with PORTFOLIO_PHASE=preview and restrict access. |

The current sitemap remains authoritative. The future project feed returns a noindex 404 in the current phase. In the future phase the supplemental feed shares the canonical project entries and language pairs. Before any city cutover, test every EN/AR deep link and PDF, one-hop redirect, reciprocal alternate, host-specific robots file, share asset and canonical on both hosts. Make the primary host own the case routes and the sitemap before changing DNS. Avoid a redirect to a canonical that redirects back. The future infrastructure was not switched or certified here.

## Verification

- Raw GETs used manual redirects. Mobile DOM checks replayed the captured production HTML with its scripts, assets and email decoder through a loopback proxy. The proxy intercepted analytics and write requests. This isolates hydration from production writes. It does not simulate Cloudflare bot verification or real network timing. Blocking the decoder during an initial harness check caused a hydration mismatch. Restoring that public script made the 38-page comparison pass. Do not infer a live hydration fault from the first run.
- Both 38-route mobile runs at 390 CSS pixels matched H1, title and normalized canonical with the raw document. No chunk failures or document overflow. Visual checks covered 1280×800 English Work and suuuperXO, Arabic EVChargee, 375×812 English suuuperXO and 390×844 Arabic MCP. Clicking the English project row opened the intended case. With script execution blocked, both indexes exposed 14 links each, both sample articles were readable and the home name remained text. The dither is decorative. These checks do not cover physical Safari or every animation frame.
- The original build failed the new graph and title assertions. A fault-injection run additionally proved the audit catches a disallowed public prefix, missing image, dangling JSON-LD reference, missing awards destination and indexable preview. A future lastmod was correctly omitted. Local current-feed checks were followed by a production build with all 14 reviewed field sets, including 7 new translations, and the packaged standalone server. The published feed was unchanged. Timestamps in the rehearsal were preserved from the snapshot. The dashboard will assign new timestamps on real edits.
- The draft data passed the dashboard content schema, required-field checks, translation checks and the portfolio reader. The standalone HTTP check passed 38 sitemap URLs with no fallbacks. Real staging publication, invalidation across replicas, and rollback in the live editor remain untested. The old checkout was checked separately against its eight existing fixtures. Never treat that fixture count as a production result.
- Node type checks, lint, case/links, admin auth, annotation, SEO examples and browser checks are independent of deployment. Stale generated route types in the old checkout initially referred to the removed root layout. Regenerating with `next typegen` fixed the check without changing the layout.
- The audit checks graph connectivity and ID uniqueness, breadcrumbs, article language and author. All 38 draft pages also passed a local comparison of 15 types and 28 properties with the [Schema.org vocabulary](https://schema.org/version/latest/schemaorg-current-https.jsonld), including inherited property domains. This is a vocabulary and graph check. It does not establish eligibility in Google. [TechArticle](https://schema.org/TechArticle) describes a technical write-up. The [Google article documentation](https://developers.google.com/search/docs/appearance/structured-data/article) covers specific supported article formats. [Software app enhancements](https://developers.google.com/search/docs/appearance/structured-data/software-app) have separate requirements. No offer, rating or review was inferred. Verify live [breadcrumbs](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) and [profiles](https://developers.google.com/search/docs/appearance/structured-data/profile-page) again after release.

## Mobile lab observations

One Lighthouse 12.1 simulated mobile navigation per route on loopback for each version. Same public content, base 8bd0658 and a code candidate. The candidate included font and prefetch changes. A later full editorial build was also exercised separately. Compare directions cautiously. These are single runs without a production CDN, and blocking time is sensitive to concurrent CPU load.

| Route | Largest paint, seconds | Layout shift | Blocking time, ms | Transfer, KiB | Font requests |
|---|---:|---:|---:|---:|---:|
| Home | 3.6 → 2.9 | 0 → 0 | 440 → 130 | 585 → 522 | 10 → 6 |
| Projects | 4.1 → 3.5 | 0 → 0 | 10 → 250 | 616 → 486 | 10 → 6 |
| suuuperXO | 5.3 → 3.3 | 0 → 0 | 690 → 220 | 751 → 701 | 10 → 7 |
| Arabic EVChargee | 4.9 → 3.3 | .002 → .002 | 80 → 160 | 764 → 714 | 13 → 10 |

Bai Jamjuree variants and Geist Mono now load when used. Chakra Petch retains its preload. The index used to fetch multiple full case payloads before any selection. Row titles now defer those requests, trading some potential cold-click latency for less speculative work. Desktop preview links remain available. The cover uses Next’s current preload API and a width bound matched to the layout. No animation was removed. Script transfer stayed around 236–241 KiB. Script boot time ranged from 0.4–1.6 seconds before and 0.5–1.6 seconds after. This includes work beyond hydration. Two blocking-time samples increased, so there is no general responsiveness claim. On the final draft build through the test proxy Arabic EVChargee reached 660 ms blocking time. Recheck that route on a real phone before drawing conclusions. Field INP cannot be derived from lab blocking time.

## Search and AI access

The wildcard robots group permits public pages and excludes admin and API paths. Do not add crawler-specific groups without preserving those exclusions. [Google’s AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) and [Bing’s webmaster guidance](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) emphasize crawlable, useful pages. Verify the property’s search-feature controls and review verified-bot response codes at the edge. A permissive file alone cannot establish access through the edge firewall.

[OpenAI distinguishes OAI-SearchBot and GPTBot](https://developers.openai.com/api/docs/bots). [Anthropic documents separate search and training agents](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler). [Perplexity documents PerplexityBot](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). The owner’s existing training choice is unchanged. The plain Markdown index remains experimental. No dependency on special AI files, guaranteed citations or search placement was introduced.

## Release and measurement

1. Apply the isolated production patch to the matching main revision in the normal release process. Recheck the diff if main has moved. Keep dashboard and private measurement files outside the release. Check the staging header, then verify that it is absent from the apex. Build and run the checks in [discoverability](discoverability.md).
2. In the dashboard compare each current published timestamp and any draft against the local before/after fields. Preserve newer work. Save a draft, preview both languages, verify media, links and product destinations. Keep slug, dates, categories and cover unchanged. Publish only with authorization. If a revision is wrong, restore its previous version in the dashboard or copy back just the original fields. Do not import a stale snapshot wholesale.
3. Record separate dates for the code release and each publication. Check the generated sitemap after refresh, rendered snippets, 404s, redirects and social images. Use the [Rich Results Test](https://search.google.com/test/rich-results) on public URLs only. Do not submit private drafts. Follow [Google’s language pairing](https://developers.google.com/search/docs/specialty/international/localized-versions), [descriptive title](https://developers.google.com/search/docs/appearance/title-link) and [lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) guidance.
4. Keep the baseline private. In Search Console compare the same search type and complete days. Filter to the HTTPS apex and separate EN and AR detail routes from indexes and other hosts. Split name, handle and product searches from problem queries, flag ambiguous names, and keep hidden queries unassigned. Track clicks, impressions, CTR (total clicks divided by total impressions), position, disclosed query count, distinct cases with impressions, device and country. Track newly released pages by age. An absent row is not a measured zero. Track referral visits from product sites separately. Sign in to Bing Webmaster Tools with the verified property or import it from Search Console for equivalent inspection and sitemap reports.

| After release | Measure | Decision |
|---|---|---|
| 7 days | Compare submitted and discovered URLs, index state, actual last crawl, chosen canonical and exclusions to the URL list. Check new Arabic pairs and redirects. | Fix fetch, rendering or canonical regressions immediately. Do not infer rankings from a short sample. |
| 28 days | Compare 28 complete days with the preceding 28. Group by case and locale, then split branded and problem queries. Check the field report if enough samples exist. | If indexed with no impressions, revisit query alignment and incoming references. If excluded, inspect the reason first. |
| 60 days | Compare days 31–60 with 1–30. Review CTR only for comparable queries, device and position. Check which domain answers play, publish or setup intent. | Test one title or opening at a time on a page with enough impressions. Check links to the intended product and engineering explanation. |
| 90 days | Compare two 90-day windows and report current cases separately from removed or newly published URLs. Compare Arabic coverage, relevant non-brand queries, qualified referrals and inquiries where available. | Keep changes supported by comparable evidence. Pick the next experiment from [the research backlog](search-strategy.md). Do not attribute seasonal or launch effects to metadata alone. |
