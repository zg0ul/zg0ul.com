// Crawls a running build and fails on the SEO regressions that are easy to
// reintroduce: wrong canonicals, missing/duplicate titles, conflicting robots
// metas, broken JSON-LD, sitemap URLs that aren't 200, h1 text without spaces.
//
//   pnpm build && pnpm start -p 3100 &   then   pnpm seo:check [baseUrl]
//
// URLs in the sitemap and canonicals use https://zg0ul.com; they are mapped
// onto the base URL so the check also runs against a local build.
const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
const SITE = "https://zg0ul.com";
const local = (u) => u.replace(SITE, BASE);

const failures = [];
const fail = (url, msg) => failures.push(`${url}: ${msg}`);
const warnings = [];
const warn = (url, msg) => warnings.push(`${url}: ${msg}`);
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const text = (s) =>
  s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ").trim();

async function get(url) {
  const res = await fetch(url, { redirect: "manual" });
  return { status: res.status, html: await res.text(), headers: res.headers };
}

// robots.txt and sitemap
const robots = await get(`${BASE}/robots.txt`);
if (!robots.html.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail("/robots.txt", "no sitemap line");
if (/^Disallow: \/$/m.test(robots.html)) fail("/robots.txt", "disallows the whole site");

const sitemap = await get(`${BASE}/sitemap.xml`);
const urls = all(sitemap.html, /<loc>([^<]+)<\/loc>/g);
if (urls.length < 4) fail("/sitemap.xml", `only ${urls.length} URLs`);

const titles = new Map();
for (const url of urls) {
  const { status, html } = await get(local(url));
  if (status !== 200) {
    fail(url, `status ${status} (sitemap URLs must be 200, not redirects)`);
    continue;
  }
  const head = html.slice(0, html.indexOf("</head>"));

  const canon = all(head, /(<link[^>]*rel="canonical"[^>]*>)/g);
  if (canon.length !== 1) fail(url, `${canon.length} canonical tags`);
  else if (attr(canon[0], "href") !== url) fail(url, `canonical is ${attr(canon[0], "href")}`);

  const title = all(head, /<title>([^<]*)<\/title>/g);
  if (title.length !== 1) fail(url, `${title.length} <title> tags`);
  else if (titles.has(title[0])) fail(url, `title duplicates ${titles.get(title[0])}`);
  else titles.set(title[0], url);

  const desc = head.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!desc) fail(url, "no meta description");
  // Project descriptions are admin content: a short one is worth fixing, not a build break.
  else if (desc.length < 50) warn(url, `description is ${desc.length} chars ("${desc}")`);
  if (/<meta name="robots" content="[^"]*noindex/.test(head)) fail(url, "noindex on a sitemap URL");
  if (!/<meta property="og:image"/.test(head)) fail(url, "no og:image");

  const h1 = all(html, /<h1[^>]*>([\s\S]*?)<\/h1>/g);
  if (h1.length !== 1) fail(url, `${h1.length} h1 elements`);
  else if (text(h1[0]).split(" ").length < 2 && text(h1[0]).length > 14)
    fail(url, `h1 text has no spaces: "${text(h1[0])}"`);

  const ld = all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
  if (!ld.length) fail(url, "no JSON-LD");
  const types = [];
  for (const block of ld) {
    try {
      for (const n of JSON.parse(block)["@graph"] ?? []) types.push(n["@type"]);
    } catch (e) {
      fail(url, `JSON-LD does not parse: ${e.message}`);
    }
  }
  if (!types.includes("Person")) fail(url, "JSON-LD has no Person");
  if (url === `${SITE}/about` && !types.includes("ProfilePage")) fail(url, "no ProfilePage");
  if (url.includes("/projects/") && !types.includes("BreadcrumbList")) fail(url, "no BreadcrumbList");
}

// The 404 page: right status, one noindex, no canonical pointing elsewhere.
const missing = await get(`${BASE}/this-page-does-not-exist`);
if (missing.status !== 404) fail("/404", `status ${missing.status}`);
const robotsMetas = all(missing.html, /<meta name="robots" content="([^"]*)"/g);
if (robotsMetas.length !== 1 || !robotsMetas[0].includes("noindex"))
  fail("/404", `robots metas: ${JSON.stringify(robotsMetas)}`);
if (/rel="canonical"/.test(missing.html)) fail("/404", "has a canonical");

for (const path of ["/awards", "/about/"]) {
  const r = await get(`${BASE}${path}`);
  if (![301, 308].includes(r.status)) fail(path, `expected a permanent redirect, got ${r.status}`);
}

if (warnings.length) console.warn(`! ${warnings.length} warning(s):\n  ` + warnings.join("\n  "));
if (failures.length) {
  console.error(`✗ ${failures.length} problem(s):\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log(`✓ ${urls.length} sitemap URLs, robots.txt and the 404 page pass`);
