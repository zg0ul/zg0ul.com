// Run the real public Supabase query and route functions with an in-memory
// PostgREST response. No credentials, remote traffic, writes or admin login.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import identity from "../src/content/identity.json" with { type: "json" };

const phase = process.env.PORTFOLIO_PHASE || "future";
process.env.PORTFOLIO_PHASE = phase;
process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:1";
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon";
delete process.env.M02_LOCAL;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "next/server" || specifier === "next/cache")
      return next(specifier + ".js", context);
    if (
      specifier === "@/lib/supabase/admin" ||
      specifier === "@/lib/admin-api-auth"
    )
      return {
        shortCircuit: true,
        url: "data:text/javascript,export function createAdminClient(){throw Error('unexpected admin client')} export const checkAdminAPIAuth = createAdminClient, createUnauthorizedResponse = createAdminClient",
      };
    if (specifier === "@/components/TechIcons")
      return {
        shortCircuit: true,
        url: "data:text/javascript,export const getTechById=()=>null",
      };
    if (specifier.startsWith("@/")) {
      const url = new URL("../src/" + specifier.slice(2), import.meta.url);
      if (!existsSync(fileURLToPath(url))) url.pathname += ".ts";
      return { shortCircuit: true, url: url.href };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith("/identity.json"))
      return {
        format: "module",
        shortCircuit: true,
        source: "export default " + JSON.stringify(identity),
      };
    return next(url, context);
  },
});
const project = (slug) => ({
  id: "record-" + slug,
  slug,
  title: "English case " + slug,
  short_description: "A synthetic example for the public project pipeline.",
  long_description: "English only",
  featured: false,
  technologies: ["TypeScript"],
  created_at: "2026-12-01T00:00:00Z",
  categories: ["web"],
});
// The CMS holds the eight cases that are live today.
const cms = [
  "personal-knowledge-mcp",
  "searchable-images",
  "wallcrawler",
  "trivioso",
  "tipsy",
  "calculator-with-history",
  "wordle-clone",
  "sarab",
];
const rows = cms.map(project);
let reads = 0;
let revalidate;
globalThis.fetch = async (url, init) => {
  assert.equal(new URL(url).origin, "http://127.0.0.1:1");
  assert.equal(init.method, "GET");
  assert.equal(new Headers(init.headers).get("apikey"), "test-anon");
  assert.deepEqual(init.next.tags, ["projects"]);
  revalidate = init.next.revalidate;
  reads++;
  const id = new URL(url).searchParams.get("id");
  return Response.json(id ? rows.filter((row) => "eq." + row.id === id) : rows);
};
const { getProjects, getProject } = await import("../src/lib/projects.ts");
const slug = "new-cms-only";
const future = phase === "future";
// Every word comes from the CMS. A project that isn't there doesn't exist.
assert.ok(!("projects" in identity));
assert.equal(await getProject("suuuperxo"), null);
const image = await getProject("searchable-images");
assert.equal(image.title, "English case searchable-images");
assert.equal(image.short_description, project("x").short_description);
assert.equal(image.long_description, "English only");
rows[1].title = "Edited in the admin";
assert.equal((await getProject("searchable-images")).title, rows[1].title);
rows.push({ ...project("suuuperxo"), published: true });
assert.equal((await getProject("suuuperxo")).title, "English case suuuperxo");
rows.pop();
rows.push({ ...rows[1], id: "duplicate", title: "Duplicate slug" });
assert.equal(
  (await getProjects()).filter((p) => p.slug === "searchable-images").length,
  1,
);
rows.pop();
assert.equal(await getProject(slug), null);
rows.push({ ...project(slug), published: true, internal_notes: "redacted" });
rows.push({ ...project("draft-case"), featured: true, published: false });
rows.push({ ...project("scheduled-case"), published_at: "2999-01-01" });
rows[0].featured = true;
rows.push({ ...project("private-case"), visibility: "private" });
rows.push({ ...project("not-ready"), status: "draft" });
rows.push({ ...project("broken/path"), published: true });
assert.equal((await getProject(slug)).title, "English case " + slug);
assert.equal(await getProject("draft-case"), null);
assert.equal(await getProject("scheduled-case"), null);
assert.equal(revalidate, 300);
const { GET: list } = await import("../src/app/api/projects/route.ts");
const { GET: featured } =
  await import("../src/app/api/projects/featured/route.ts");
const { GET: byId } = await import("../src/app/api/projects/[id]/route.ts");
const api = new Request("http://127.0.0.1:1/api/projects?category=web");
assert.equal((await (await list(api)).json()).length, 9);
assert.equal((await (await featured()).json()).length, 1);
const city = async (lang) =>
  (
    await list(
      new Request("http://127.0.0.1:1/api/projects?view=city&lang=" + lang),
    )
  ).json();
const live = await city("en");
assert.equal(
  live.find((p) => p.slug === slug)?.summary,
  project(slug).short_description,
);
assert(
  !live.some(
    (p) =>
      "long_description" in p ||
      "internal_notes" in p ||
      p.slug === "draft-case",
  ),
);
assert.deepEqual(await city("ar"), []);
const record = (id) => byId(api, { params: Promise.resolve({ id }) });
assert.equal((await record("record-draft-case")).status, 404);
assert.equal((await record("record-" + slug)).status, 200);
assert.equal(
  (await (await record("record-" + slug)).json()).internal_notes,
  undefined,
);
assert.equal(revalidate, 0);
assert.equal(await getProject("private-case"), null);
assert.equal(await getProject("not-ready"), null);
assert.equal(await getProject("broken/path"), null);
assert.equal((await getProject(slug)).internal_notes, undefined);
assert.equal((await getProjects()).length, 9);
const { pageMeta } = await import("../src/lib/og/meta.ts");
const { projectGraph } = await import("../src/lib/seo/jsonld.ts");
const { default: sitemap } = await import("../src/app/sitemap.ts");
const { GET: projectMap } =
  await import("../src/app/projects-sitemap.xml/route.ts");
const { siteGraph } = await import("../src/lib/seo/jsonld.ts");
const { socials } = await import("../src/content/profile.ts");
assert.deepEqual(
  siteGraph(false)["@graph"][0].sameAs,
  socials.map((s) => s.url),
);
const url = "https://zg0ul.com/projects/" + slug;
const meta = pageMeta(
  "English case",
  "English only",
  "/projects/" + slug,
  true,
  undefined,
  false,
);
assert.deepEqual(meta.alternates, { canonical: url });
assert.equal(meta.openGraph.url, url);
assert.equal(projectGraph(await getProject(slug))["@graph"][0].url, url);
const locations = async () => {
  const primary = await sitemap();
  const supplement = await projectMap();
  if (phase !== "future") {
    assert.equal(supplement.status, 404);
    return primary.map((entry) => entry.url);
  }
  assert.equal(primary.length, 0);
  assert.equal(supplement.status, 200);
  assert.equal(revalidate, 0);
  assert.match(supplement.headers.get("cache-control"), /no-store/);
  return [...(await supplement.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );
};
const urls = await locations();
const indexable = phase === "current" || phase === "future";
assert.equal(
  urls.length,
  phase === "current" ? 19 : future ? 9 : 0,
);
assert.equal(urls.includes(url), indexable);
assert.ok(
  !urls.some(
    (loc) => loc.includes("/ar/projects/" + slug) || loc.includes("draft-case"),
  ),
);
rows.find((row) => row.slug === slug).published = false;
rows.splice(
  rows.findIndex((row) => row.slug === "searchable-images"),
  1,
);
rows.find((row) => row.slug === "sarab").status = "draft";
for (const key of [slug, "searchable-images", "sarab"]) {
  assert.equal(await getProject(key), null);
  assert.ok(!(await locations()).some((loc) => loc.endsWith("/" + key)));
}
assert.ok(reads > 0);
// An upstream failure must surface, never fall back to an empty or static list.
globalThis.fetch = async () => new Response("{}", { status: 503 });
await assert.rejects(getProjects(true));
assert.equal((await list(api)).status, 500);
console.log(
  "PASS",
  phase,
  "anonymous queries + all public project API reads, new project, no draft/private/scheduled rows, canonical, JSON-LD, sitemap and withdrawal.",
);
