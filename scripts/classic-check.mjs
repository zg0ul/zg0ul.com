// Run only against the isolated preview. The checks never follow redirects,
// load third-party resources or submit the contact form.
import assert from "node:assert/strict";
import { cityPath } from "../src/lib/classic-navigation.ts";
import { projectMonth } from "../src/lib/project-period.ts";
import identity from "../src/content/identity.json" with { type: "json" };
import rows from "./fixtures/public-projects.json" with { type: "json" };
const port = process.argv[2] || "4522";
assert.match(port, /^\d+$/);
const phase = process.env.PORTFOLIO_PHASE;
const origin = "http://127.0.0.1:" + port;
const live = "https://zg0ul.com";
const current = phase === "current";
// Project text belongs to the CMS. None of it may come back into the code.
assert.ok(!("projects" in identity), "identity.json holds project text again");
const projects = rows;
const profiles = ["github", "linkedin", "x.com", "youtube", "instagram"];
const request = (path) => fetch(origin + path, { redirect: "manual" });
const paths = [
  "",
  "/about",
  "/projects",
  "/resume",
  "/links",
  ...projects.map((p) => "/projects/" + p.slug),
];
const city =
  process.env.M021_RC === "1"
    ? phase === "future"
      ? "http://127.0.0.1:4631"
      : "http://127.0.0.1:4621"
    : "http://127.0.0.1:4521";
for (const [index, month] of [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
].entries()) {
  const date = new Date(Date.UTC(2026, index, 1)).toISOString();
  assert.equal(projectMonth(date, true), month + " 2026", date);
}
assert.equal(projectMonth("2026-12-01", false), "December 2026");
assert.equal(projectMonth(null, true), null);
assert.equal(projectMonth("invalid", true), null);
for (const weight of [400, 500, 600, 700]) {
  const font = await request(
    "/fonts/ibm-plex-sans-arabic-" + weight + ".woff2",
  );
  assert.equal(font.status, 200);
  assert.equal(
    Buffer.from(await font.arrayBuffer())
      .subarray(0, 4)
      .toString(),
    "wOF2",
  );
}
const sitemap = await (await request("/sitemap.xml")).text();
const projectsMap = await request("/projects-sitemap.xml");
if (phase === "future") {
  assert.equal(projectsMap.status, 200);
  assert.match(projectsMap.headers.get("cache-control"), /no-store/);
  const xml = await projectsMap.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(
    locs.sort(),
    projects.map(({ slug }) => live + "/projects/" + slug).sort(),
  );
} else {
  assert.equal(projectsMap.status, 404);
  assert.equal(projectsMap.headers.get("x-robots-tag"), "noindex");
}
const titles = new Set();
const indexable = phase === "current" || phase === "future";
assert.equal(
  (sitemap.match(/<loc>/g) || []).length,
  // English project pages are listed, the Arabic ones are not
  phase === "current" ? paths.length * 2 - projects.length : 0,
);
for (const prefix of ["", "/ar"]) {
  const ar = !!prefix;
  const home = prefix || "/";
  assert.equal(cityPath(prefix + "/about", "#awards"), home + "#stage");
  assert.equal(cityPath(home, "#contact"), home + "#contact");
  assert.equal(
    cityPath(prefix + "/projects/searchable-images", "#implementation"),
    home + "#more",
  );
  assert.equal(
    cityPath(prefix + "/projects/new-cms-entry", ""),
    home + "#more",
  );
  for (const path of paths) {
    const url = prefix + path || "/";
    const response = await request(url);
    assert.equal(response.status, 200, url);
    const html = await response.text();
    const head = html.split("</head>")[0];
    assert.ok(
      html.includes(
        `<html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}"`,
      ),
      url,
    );
    const project = projects.find((p) => path === "/projects/" + p.slug);
    // Arabic project pages repeat the English text, so they point to it
    const own = project ? path : prefix + path;
    assert.ok(head.includes(`rel="canonical" href="${live + own}"`), url);
    assert.ok(!/localhost|127\.0\.0\.1|new\.zg0ul\.com/.test(head), url);
    for (const lang of ["ar", "en", "x-default"]) {
      const href = live + (lang === "ar" ? "/ar" : "") + path;
      assert.equal(
        head.includes(`hrefLang="${lang}" href="${href}"`),
        !project,
        url,
      );
    }
    assert.equal(
      response.headers.get("x-robots-tag") === "noindex",
      !indexable,
      url,
    );
    assert.equal(
      head.includes('name="robots" content="noindex'),
      !indexable,
      url,
    );
    assert.ok(
      head.includes(`property="og:locale" content="${ar ? "ar_JO" : "en_US"}"`),
      url,
    );
    assert.ok(head.includes('property="og:image"'), url);
    const returnHref =
      city + (project ? home + "#more" : url);
    if (current) {
      // At most one link to the interactive site, to a page that exists.
      for (const [, href] of html.matchAll(/href="([^"]*(?:new\.zg0ul\.com|127\.0\.0\.1)[^"]*)"/g))
        assert.equal(href, "https://new.zg0ul.com", url);
      assert.doesNotMatch(html, /fanak/i, url);
      assert.doesNotMatch(html, /المدينة التفاعلية|browser demo|in the city/, url);
    } else
      assert.ok(
        phase !== "future" || html.includes('href="' + returnHref + '"'),
        url + " → " + returnHref,
      );
    if (path === "")
      for (const name of [identity.name, identity.arabicName, identity.handle])
        assert.ok(
          html.replace(/<script[\s\S]*?<\/script>/g, "").includes(name),
          url + " " + name,
        );
    if (project)
      assert.ok(
        !html.includes('href="' + city + url + '"'),
        url + " links back to itself",
      );
    if (ar) {
      const visible = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<[^>]+>/g, " ");
      assert.doesNotMatch(
        visible,
        /[٠-٩]|كانون (?:الأول|الثاني)|شباط|آذار|نيسان|أيار|حزيران|تموز|آب (?=\d{4})|أيلول|تشرين (?:الأول|الثاني)/u,
        url,
      );
      if (path === "/about" || path === "/resume") {
        for (const period of ["مارس 2023", "أكتوبر 2023", "نوفمبر 2022"])
          assert.ok(visible.includes(period), url + " " + period);
      }
      if (path === "" || path === "/resume") {
        for (const { period } of identity.ar.experience)
          assert.ok(visible.includes(period), url + " " + period);
      }
    }
    const title = head.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), url);
    titles.add(title);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, url);
    const graph = [
      ...html.matchAll(
        /<script type="application\/ld\+json">(.*?)<\/script>/gs,
      ),
    ].flatMap((m) => JSON.parse(m[1])["@graph"]);
    const person = graph.find(
      (n) => n["@type"] === "Person" && n["@id"] === live + "/#person",
    );
    profiles.forEach((site, i) =>
      assert.ok(person.sameAs[i].includes(site), url + " " + site),
    );
    assert.deepEqual(
      [person.name, ...person.alternateName].sort(),
      [identity.name, identity.arabicName, identity.handle].sort(),
      url,
    );
    if (path === "/resume")
      assert.ok(html.includes('href="' + identity.pdf + '"'), url);
    if (path === "/about") {
      assert.ok(html.includes('id="awards"'), url);
      assert.equal(
        graph.find((node) => node["@type"] === "ProfilePage")?.mainEntity?.[
          "@id"
        ],
        live + "/#person",
        url,
      );
    }
    if (project) {
      const works = graph.filter((node) => node["@type"] === "CreativeWork");
      assert.equal(works.length, 1, url);
      assert.equal(works[0]["@id"], live + path + "#work", url);
      assert.equal(works[0].url, live + path, url);
      assert.equal(works[0].inLanguage, "en", url);
      assert.equal(works[0].contributor?.["@id"], live + "/#person", url);
      assert.equal(works[0].description, project.short_description, url);
      const crumbs = graph.find((node) => node["@type"] === "BreadcrumbList");
      assert.deepEqual(
        crumbs?.itemListElement.map((item) => item.item),
        [live + "/projects", live + path],
        url,
      );
    }
    if (path === "/projects")
      for (const item of projects)
        assert.ok(
          html.includes('href="' + prefix + "/projects/" + item.slug + '"'),
          item.slug,
        );
  }
  for (const path of [
    "/missing-classic-check",
    "/projects/not-a-real-project",
    "/projects/suuuperxo",
  ]) {
    const response = await request(prefix + path);
    assert.equal(response.status, 404, prefix + path);
    assert.match(await response.text(), /name="robots" content="noindex/);
  }
  const awards = await request(prefix + "/awards");
  assert.equal(awards.status, 308);
  assert.equal(
    new URL(awards.headers.get("location"), origin).href,
    origin + prefix + "/about#awards",
  );
}
for (const path of [identity.pdf, "/resume/pdf"]) {
  const pdf = await request(path);
  assert.equal(pdf.status, 200, path);
  assert.match(pdf.headers.get("content-type"), /^application\/pdf/);
  assert.equal(
    Buffer.from(await pdf.arrayBuffer())
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
}
console.log(
  "Classic",
  phase ?? "preview",
  titles.size,
  "pages, fonts, dates, language pairs, no project text in the code, schema, redirects, 404s and both PDFs passed.",
);
