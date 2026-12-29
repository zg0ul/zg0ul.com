// Verify runtime fallback against a disposable copy of an existing RC build.
// Only loopback GETs. No changes to the application cache or the public fixture.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { cpSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import rows from "./fixtures/public-projects.json" with { type: "json" };

const phase = process.env.PORTFOLIO_PHASE;
assert.ok(["current", "future"].includes(phase));
const dist = process.env.CLASSIC_DIST || ".next-rc-" + phase;
assert.ok(existsSync(dist + "/BUILD_ID"));
const slug = "synthetic-english-after-build";
const draft = "synthetic-draft-after-build";
assert.ok(!existsSync(dist + "/server/app/projects/" + slug + ".html"));
const entry = {
  ...rows[0],
  id: slug,
  slug,
  title: "Synthetic release probe",
  short_description:
    "An anonymous reader can reach this published example in English.",
  long_description: "A synthetic example only.",
  featured_image: null,
  featured: false,
  github_url: null,
  published: true,
};
const fixture = [
  ...rows,
  entry,
  { ...entry, id: draft, slug: draft, published: false },
];
const server = createServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
const port = server.address().port;
server.close();
await once(server, "close");
const temp = mkdtempSync(resolve(".next-rc-probe-"));
let child;
try {
  cpSync(dist, temp + "/" + dist, {
    recursive: true,
    // route-cache holds pages (404s too) saved while the preview was used.
    filter: (file) =>
      !["/cache", "/trace", "/server/route-cache"].some((x) => file === dist + x),
  });
  cpSync("src/lib/og", temp + "/src/lib/og", { recursive: true });
  for (const file of [
    "next.config.ts",
    "package.json",
    "tsconfig.json",
    dist.replace(".next-", "tsconfig.") + ".json",
  ])
    cpSync(file, temp + "/" + file);
  child = spawn(
    process.execPath,
    [
      resolve("node_modules/next/dist/bin/next"),
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    {
      stdio: ["ignore", "inherit", "inherit"],
      cwd: temp,
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        NODE_OPTIONS: `--require="${resolve("scripts/classic-isolation.cjs")}"`,
        NEXT_TELEMETRY_DISABLED: "1",
        M02_LOCAL: "1",
        M021_RC: "1",
        PORTFOLIO_PHASE: phase,
        CLASSIC_DIST: dist,
        M021_PUBLIC_FIXTURE: JSON.stringify(fixture),
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:1",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "local",
        SUPABASE_SERVICE_ROLE_KEY: "local",
      },
    },
  );
  const request = (path) =>
    fetch("http://127.0.0.1:" + port + path, { redirect: "manual" });
  let ready = false;
  for (let i = 0; i < 120 && child.exitCode === null; i++) {
    ready = await request("/robots.txt").then(
      (r) => r.ok,
      () => false,
    );
    if (ready) break;
    await delay(250);
  }
  assert.ok(ready, "Probe server did not become ready");
  for (const lang of ["en", "ar"]) {
    const cards = await request("/api/projects?view=city&lang=" + lang);
    assert.equal(cards.status, 200);
    const list = await cards.json();
    assert.equal(
      list.some((row) => row.slug === slug),
      lang === "en",
    );
    assert.ok(
      !list.some((row) => row.slug === draft || "long_description" in row),
    );
  }
  assert.equal((await request("/api/projects")).status, 503);
  const path = "/projects/" + slug;
  const response = await request(path);
  assert.equal(response.status, 200);
  const html = await response.text();
  const canonical = "https://zg0ul.com" + path;
  assert.ok(html.includes(`rel="canonical" href="${canonical}"`));
  assert.ok(html.includes(`property="og:url" content="${canonical}"`));
  assert.ok(html.includes(`"@id":"${canonical}#work"`));
  assert.ok(html.includes("Synthetic release probe"));
  assert.ok(!html.split("</head>")[0].includes('hrefLang="ar"'));
  assert.ok(!html.includes(draft));
  const arabic = await request("/ar" + path);
  assert.equal(arabic.status, 200);
  assert.ok(
    (await arabic.text()).includes(`rel="canonical" href="${canonical}"`),
  );
  for (const missing of [
    "/projects/" + draft,
    "/ar/projects/" + draft,
  ]) {
    const r = await request(missing);
    assert.equal(r.status, 404, missing);
    assert.match(await r.text(), /name="robots" content="noindex/);
  }
  if (phase === "future") {
    const xml = await (await request("/projects-sitemap.xml")).text();
    assert.ok(xml.includes("<loc>" + canonical + "</loc>"));
    assert.ok(!xml.includes("/ar" + path) && !xml.includes(draft));
    assert.equal((xml.match(/<loc>/g) || []).length, rows.length + 1);
  }
  console.log(
    "PASS",
    phase,
    "runtime project absent at build, English 200 with root canonical, OG and JSON-LD, the Arabic page points to it, noindex 404 for both draft paths",
    phase === "future" ? "and the live project sitemap" : "",
  );
} finally {
  if (child && child.exitCode === null && child.signalCode === null) {
    child.kill("SIGTERM");
    await once(child, "exit");
  }
  rmSync(temp, { recursive: true, force: true });
}
