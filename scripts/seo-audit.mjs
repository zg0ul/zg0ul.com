// Audit the public HTTP contract, never execute page scripts or follow external links.
// Next bundles this parser. Keep the internal import here so an upgrade fails loudly.
import html from "next/dist/compiled/node-html-parser/index.js";
import { readFile } from "node:fs/promises";

const site = "https://zg0ul.com";
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3100").origin;
const errors = [];
const warnings = [];
const check = (ok, path, message) => {
  if (!ok) errors.push(path + " " + message);
};
const absolute = (path) => new URL(path, site).href;
const clean = (node) => node?.text.replace(/\s+/g, " ").trim() ?? "";
const attr = (doc, selector, key) =>
  doc.querySelector(selector)?.getAttribute(key);
const href = (doc, selector) => attr(doc, selector, "href");
const fetchPath = async (path, status = 200) => {
  const url = new URL(path, base);
  if (url.origin !== base) throw Error("Unexpected crawl target " + path);
  const res = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  check(
    res.status === status,
    path,
    "expected " + status + ", got " + res.status,
  );
  return res;
};
const robots = await (await fetchPath("/robots.txt")).text();
// This site has one explicit allow-all group and two non-public prefixes.
// Fail closed if a deploy adds a crawler-specific block or a new restriction.
const policy = robots
  .split(/\r?\n/)
  .map((line) => line.split("#")[0].trim().toLowerCase())
  .filter(Boolean);
check(
  policy.includes("sitemap: " + site + "/sitemap.xml") &&
    policy
      .filter((line) => /^(user-agent|allow|disallow):/.test(line))
      .sort()
      .join("|") === "allow: /|disallow: /admin|disallow: /api/|user-agent: *",
  "/robots.txt",
  "unexpected crawler policy",
);
const xml = await (await fetchPath("/sitemap.xml")).text();
const entries = new Map();
for (const [, body] of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const loc = body.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
  if (!loc.startsWith(site + "/") && loc !== site) {
    errors.push("Unexpected sitemap URL " + loc);
    continue;
  }
  const path = new URL(loc).pathname;
  check(
    !entries.has(path) && absolute(path) === new URL(loc).href,
    path,
    "duplicate or noncanonical sitemap URL",
  );
  entries.set(path, body);
}
// The independent inventory catches even a project omitted by both /projects and the XML.
// A local JSON snapshot also supports isolated builds with the API disabled.
const projects = process.argv[3]
  ? JSON.parse(await readFile(process.argv[3], "utf8"))
  : await (await fetchPath("/api/projects")).json();
if (!Array.isArray(projects) || !projects.length)
  throw Error("No public project inventory");
const expected = new Set([
  "/",
  "/ar",
  "/about",
  "/ar/about",
  "/resume",
  "/ar/resume",
  "/projects",
  "/ar/projects",
  "/links",
  "/ar/links",
]);
const fallbacks = new Set();
const byPath = new Map();
for (const p of projects) {
  if (!/^[a-z0-9_][a-z0-9_-]*$/i.test(p.slug)) throw Error("Bad project slug");
  const path = "/projects/" + p.slug;
  check(!expected.has(path), path, "duplicate in published list");
  expected.add(path);
  (p.long_description_ar?.trim() && p.short_description_ar?.trim()
    ? expected
    : fallbacks
  ).add("/ar" + path);
  byPath.set(path, p);
}
for (const path of expected)
  check(entries.has(path), path, "missing from sitemap");
for (const path of entries.keys())
  check(expected.has(path), path, "unexpected sitemap entry");

function checkLanguages(doc, path, paired, xmlBody) {
  const links = doc.querySelectorAll("link[hreflang]");
  const en = path.replace(/^\/ar(?=\/|$)/, "") || "/";
  const pair = { en, ar: en === "/" ? "/ar" : "/ar" + en, "x-default": en };
  const xmlLinks = [...(xmlBody ?? "").matchAll(/<xhtml:link\b([^>]+)>/g)].map(
    (m) => html.parse("<link " + m[1] + ">").querySelector("link"),
  );
  for (const list of [links, xmlLinks]) {
    check(list.length === (paired ? 3 : 0), path, "wrong alternate count");
    if (paired)
      for (const [lang, to] of Object.entries(pair)) {
        const url = list
          .find((l) => l.getAttribute("hreflang") === lang)
          ?.getAttribute("href");
        check(
          url?.startsWith(site) &&
            new URL(url).href === absolute(to) &&
            entries.has(to),
          path,
          "bad " + lang + " alternate",
        );
      }
  }
}
function graph(doc, path, canonical, project) {
  const nodes = [];
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(s.rawText);
      check(
        data["@context"] === "https://schema.org",
        path,
        "invalid schema context",
      );
      nodes.push(...data["@graph"]);
    } catch {
      errors.push(path + " invalid JSON-LD");
    }
  }
  const ids = new Map(nodes.map((n) => [n?.["@id"], n]));
  // A reference must resolve within this document's combined graphs.
  function references(value) {
    if (!value || typeof value !== "object") return;
    if (value["@id"] && !value["@type"])
      check(
        ids.has(value["@id"]),
        path,
        "dangling JSON-LD reference " + value["@id"],
      );
    for (const child of Object.values(value)) references(child);
  }
  references(nodes);
  const person = site + "/#person",
    website = site + "/#website";
  check(
    ids.get(person)?.["@type"] === "Person" &&
      ids.get(website)?.publisher?.["@id"] === person,
    path,
    "disconnected identity",
  );
  check(
    ids.size === nodes.length &&
      nodes.every((n) => n?.["@type"] && n["@id"]?.startsWith(site + "/")),
    path,
    "missing or duplicate graph identifiers",
  );
  const url = site + canonical;
  const page = ids.get(url + "#page");
  if (path.endsWith("/about"))
    check(
      page?.mainEntity?.["@id"] === person && page["@type"] === "ProfilePage",
      path,
      "bad profile",
    );
  if (path.endsWith("/projects"))
    check(page?.["@type"] === "CollectionPage", path, "missing collection");
  if (!project) return;
  const article = ids.get(page?.mainEntity?.["@id"]);
  const work = ids.get(article?.about?.["@id"]);
  const trail = ids.get(page?.breadcrumb?.["@id"])?.itemListElement;
  check(
    page?.["@type"] === "WebPage" &&
      page.url === url &&
      article?.["@type"] === "TechArticle" &&
      article?.inLanguage === (canonical.startsWith("/ar/") ? "ar" : "en") &&
      article?.mainEntityOfPage?.["@id"] === page["@id"] &&
      work?.["@id"] === site + canonical.replace(/^\/ar\//, "/") + "#work" &&
      page?.isPartOf?.["@id"] === website &&
      article?.author?.["@id"] === person &&
      article?.headline &&
      work?.name &&
      work?.contributor?.["@id"] === person,
    path,
    "disconnected case study",
  );
  check(
    trail?.length === 2 &&
      trail.every(
        (item, i) =>
          item.position === i + 1 &&
          item.name &&
          item.item === (i ? url : url.slice(0, url.lastIndexOf("/"))),
      ),
    path,
    "invalid breadcrumb",
  );
}
const titles = new Map(),
  descriptions = new Map(),
  edges = new Map(),
  assets = new Set();
const fragments = new Map(),
  anchors = [];
const routes = new Set([...expected, ...fallbacks, ...entries.keys()]);
function image(src, path) {
  if (!src) {
    errors.push(path + " empty image URL");
    return;
  }
  const url = new URL(src, absolute(path));
  if (url.origin !== site && url.origin !== base) return;
  // Verify the actual source without triggering width variants or remote downloads.
  if (url.pathname === "/_next/image") {
    const source = url.searchParams.get("url");
    if (source?.startsWith("/") && !source.startsWith("//")) assets.add(source);
  } else assets.add(url.pathname + url.search);
}
for (const path of routes) {
  const response = await fetchPath(path);
  if (!response.ok) continue;
  const doc = html.parse(await response.text());
  const ar = path === "/ar" || path.startsWith("/ar/");
  const en = ar ? path.slice(3) || "/" : path;
  const project = byPath.get(en);
  const paired = !fallbacks.has("/ar" + en);
  const canonical = paired ? path : en;
  const meta = (name) => attr(doc, 'meta[name="' + name + '"]', "content");
  const og = (name) => attr(doc, 'meta[property="og:' + name + '"]', "content");
  const title = clean(doc.querySelector("title"));
  const description = meta("description")?.trim();
  const indexable = !fallbacks.has(path);
  check(
    doc.querySelectorAll("title").length === 1 && title && description,
    path,
    "missing title or description",
  );
  if (indexable && project && description?.length < 50)
    warnings.push(path + " short CMS description");
  if (indexable)
    for (const [map, value] of [
      [titles, title],
      [descriptions, description],
    ]) {
      check(!map.has(value), path, "duplicate metadata with " + map.get(value));
      map.set(value, path);
    }
  const robots = [
    response.headers.get("x-robots-tag"),
    ...doc
      .querySelectorAll('meta[name="robots"],meta[name="googlebot"]')
      .map((n) => n.getAttribute("content")),
  ].join(",");
  check(
    !/\b(noindex|none|nofollow)\b/i.test(robots),
    path,
    "robots restricts discovery",
  );
  const canon = href(doc, 'link[rel="canonical"]');
  check(
    doc.querySelectorAll('link[rel="canonical"]').length === 1 &&
      canon?.startsWith(site) &&
      new URL(canon).href === absolute(canonical),
    path,
    "wrong canonical",
  );
  check(
    og("title") === title &&
      og("description") === description &&
      og("url") === canon &&
      og("image")?.startsWith("https://") &&
      meta("twitter:card"),
    path,
    "bad social metadata",
  );
  check(
    attr(doc, "html", "lang") === (ar ? "ar" : "en") &&
      attr(doc, "html", "dir") === (ar ? "rtl" : "ltr"),
    path,
    "wrong language or direction",
  );
  checkLanguages(doc, path, paired, entries.get(path));
  graph(doc, path, canonical, project);
  doc.querySelectorAll("script,style,template").forEach((n) => n.remove());
  const h1 = clean(doc.querySelector("h1"));
  const label = attr(doc, "h1", "aria-label");
  check(
    !label || label.trim() === h1,
    path,
    "split heading lost text or whitespace",
  );
  let previous = 0;
  for (const heading of doc.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const level = Number(heading.rawTagName.slice(1));
    check(
      level <= previous + 1 && clean(heading),
      path,
      "empty heading or skipped level",
    );
    previous = level;
  }
  check(
    doc.querySelectorAll("h1").length === 1 &&
      h1 &&
      clean(doc.querySelector("main")).length > 50,
    path,
    "missing server-rendered heading or content",
  );
  check(
    doc.querySelectorAll("img").every((n) => n.hasAttribute("alt")),
    path,
    "missing alt attribute",
  );
  fragments.set(
    path,
    new Set(doc.querySelectorAll("[id]").map((n) => n.getAttribute("id"))),
  );
  image(og("image"), path);
  for (const img of doc.querySelectorAll("img"))
    image(img.getAttribute("src"), path);
  if (project) {
    check(
      title.split(" · ")[0] !== h1.replace(/\.$/, "") ||
        !project.technologies?.length,
      path,
      "title only names the project",
    );
    check(
      clean(doc.querySelector("article")).length > 80,
      path,
      "missing server-rendered article",
    );
    const date = entries.get(path)?.match(/<lastmod>(.*?)<\/lastmod>/)?.[1];
    const source = project.updated_at ?? project.created_at;
    if (indexable && source)
      check(
        Date.parse(source) <= Date.now()
          ? Date.parse(date) === Date.parse(source)
          : date === undefined,
        path,
        "incorrect lastmod",
      );
  }
  const links = new Set();
  for (const a of doc.querySelectorAll("a[href]")) {
    const raw = a.getAttribute("href");
    const url = new URL(raw, absolute(path));
    if (url.origin !== site && url.origin !== base) continue;
    const target = url.pathname;
    if (target.startsWith("/cdn-cgi/")) continue;
    if (url.hash && routes.has(target))
      anchors.push([path, target, decodeURIComponent(url.hash.slice(1))]);
    if (/\.[a-z0-9]+$/i.test(target) || target === "/resume/pdf")
      assets.add(target);
    else links.add(target);
  }
  edges.set(path, links);
  if (path === "/" || path === "/ar") {
    const total = clean(doc.querySelector("#work")).match(
      ar ? /كل المشاريع\s*\((\d+)\)/ : /All (\d+) projects/,
    )?.[1];
    check(
      Number(total) === projects.length,
      path,
      "incorrect advertised count",
    );
  }
}
for (const [path, links] of edges)
  for (const target of links)
    check(
      edges.has(target),
      path,
      "broken or unlisted internal link " + target,
    );
for (const [from, to, id] of anchors)
  check(fragments.get(to)?.has(id), from, "missing anchor " + to + "#" + id);
for (const target of assets) {
  const response = await fetchPath(target);
  if (!target.endsWith(".pdf") && target !== "/resume/pdf")
    check(
      response.headers.get("content-type")?.startsWith("image/"),
      target,
      "non-image response",
    );
  await response.body?.cancel();
}
if (projects.some((p) => "long_description_ar" in p)) {
  for (const path of ["/preview", "/ar/preview"]) {
    const res = await fetchPath(path);
    check(
      res.headers.get("x-robots-tag")?.includes("noindex") &&
        metaNoindex(html.parse(await res.text())),
      path,
      "preview must be noindex",
    );
  }
}
const reachable = new Set(["/"]);
for (const path of reachable)
  for (const link of edges.get(path) ?? []) reachable.add(link);
for (const path of expected) check(reachable.has(path), path, "orphan");
for (const path of byPath.keys())
  for (const prefix of ["", "/ar"])
    check(
      edges.get(prefix + "/projects")?.has(prefix + path),
      prefix + path,
      "missing from project index",
    );
for (const path of [
  "/this-page-does-not-exist",
  "/projects/seo-missing-z0",
  "/ar/projects/seo-missing-z0",
]) {
  const doc = html.parse(await (await fetchPath(path, 404)).text());
  check(
    !href(doc, 'link[rel="canonical"]') && metaNoindex(doc),
    path,
    "invalid missing page",
  );
}
function metaNoindex(doc) {
  const tags = doc.querySelectorAll('meta[name="robots"]');
  return tags.length === 1 && /noindex/.test(tags[0].getAttribute("content"));
}
for (const [path, to] of [
  ["/awards", "/about#awards"],
  ["/ar/awards", "/ar/about#awards"],
  ["/about/", "/about"],
]) {
  const res = await fetchPath(path, 308);
  const [target, hash] = to.split("#");
  if (hash)
    check(
      fragments.get(target)?.has(hash),
      path,
      "missing redirect target " + to,
    );
  check(
    new URL(res.headers.get("location"), base).href === base + to,
    path,
    "incorrect redirect",
  );
}
const pdf = "/assets/pdf/zg0ul_Resume_Full.pdf";
const download = await fetchPath("/resume/pdf");
check(
  download.headers.get("link") === "<" + site + pdf + '>; rel="canonical"' &&
    download.headers.get("content-type")?.startsWith("application/pdf"),
  "/resume/pdf",
  "expected a canonical link to the public PDF",
);
await download.body?.cancel();
if (warnings.length) console.warn(warnings.join("\n"));
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
console.log(
  entries.size +
    " sitemap entries, " +
    fallbacks.size +
    " fallbacks, " +
    projects.length +
    " projects, " +
    errors.length +
    " failures",
);
