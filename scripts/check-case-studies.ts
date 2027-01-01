// Self-check for src/lib/case-studies.ts, links.ts and dashboard.ts. Run: pnpm cases:check
import assert from "node:assert/strict";

process.env.DASHBOARD_URL = "http://dashboard.example";
const {
  CASES_URL,
  DASHBOARD,
  imageNames,
  imageUrl,
  inLanguage,
  isImageName,
  newest,
  readAnswer,
  readDraft,
} = await import("../src/lib/case-studies.ts");

const picture = (letter: string, type = "png") =>
  `${letter.repeat(64)}.${type}`;
const example = (slug: string, endDate: string | null, more = {}) => ({
  slug,
  title: "Example",
  summary: "A made-up case study.",
  article: "An example article.",
  cover: "",
  github: "",
  website: "",
  categories: ["web"],
  technologies: ["react"],
  featured: false,
  startDate: null,
  endDate,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-02T00:00:00.000Z",
  ...more,
});

assert.equal(DASHBOARD, "http://dashboard.example");
assert.equal(CASES_URL, "http://dashboard.example/public/case-studies");

const version = "2026-01-03T00:00:00.000Z";
const { projects: list } = readAnswer({
  version,
  cases: [
    example("ongoing", null),
    example("older", "2024-05-01"),
    example("newer", "2025-05-01", {
      cover: "/case-images/" + picture("a"),
      article: `![x](/case-images/${picture("b", "webp")}) /case-images/${picture("a")} /case-images/nope.png`,
      github: "https://github.com/example/example",
      featured: true,
    }),
  ],
});
assert.deepEqual(
  list.map((p) => p.slug),
  ["newer", "older", "ongoing"],
  "newest end date first, no end date last",
);
assert.deepEqual(
  [list[0].featured_image, list[0].github_url, list[0].live_url],
  ["/case-images/" + picture("a"), "https://github.com/example/example", null],
  "an empty address becomes null",
);
assert.deepEqual(imageNames(list), [picture("a"), picture("b", "webp")]);

for (const [answer, why] of [
  [null, "no answer"],
  [{ version, cases: [example("empty", null, {article:" "})] }, "unpublished article"],
  [{ version, cases: [example("a", null), example("a", null)] }, "duplicate slug"],
  [{ error: "Unavailable" }, "an error answer"],
  [{ version, cases: [] }, "an empty list must not empty the site"],
  [{ version: null, cases: [example("ok", null)] }, "no version"],
  [{ version, cases: [null] }, "a missing case study"],
] as const)
  assert.throws(() => readAnswer(answer), why);

// One wrong field refuses the whole list, whichever field it is.
const wrong: Record<string, unknown[]> = {
  slug: ["../admin", "opengraph-image", ""],
  title: [" ", 1],
  summary: ["", null],
  article: [42, null],
  titleAr: [42, null],
  summaryAr: [["نص"]],
  articleAr: [false],
  cover: ["https://elsewhere.example/a.png", "/case-images/nope.png", null],
  github: ["javascript:alert(1)", null],
  website: ["/relative", 1],
  categories: [null, ["web", 1], [""]],
  technologies: ["react", [null]],
  featured: ["yes", null],
  startDate: ["yesterday", 2024],
  endDate: ["2024-05", undefined],
  createdAt: ["2026-01-01", null],
  updatedAt: [null, 0],
};
readAnswer({ version, cases: [example("ok", null)] });
for (const [field, values] of Object.entries(wrong))
  for (const value of values)
    assert.throws(
      () =>
        readAnswer({
          version,
          cases: [example("ok", null, { [field]: value })],
        }),
      `${field}: ${value}`,
    );

// Arabic is optional, field by field. English stands in for what is missing.
const { projects: mixed } = readAnswer({
  version,
  cases: [
    example("both", "2025-01-01", {
      titleAr: "مثال",
      summaryAr: "دراسة حالة مختلقة.",
      articleAr: `## قسم\n\n![صورة](/case-images/${picture("d")})`,
    }),
    example("some", "2024-01-01", { titleAr: "مثال", summaryAr: " " }),
    example("none", null),
  ],
});
assert.deepEqual(
  mixed
    .map((p) => inLanguage(p, true))
    .map((p) => [p.title, p.titleLang, p.summaryLang, p.articleLang]),
  [
    ["مثال", "ar", "ar", "ar"],
    ["مثال", "ar", "en", "en"],
    ["Example", "en", "en", "en"],
  ],
);
assert.equal(inLanguage(mixed[0], false).title, "Example");
assert.deepEqual(
  imageNames(mixed),
  [picture("d")],
  "a picture only the Arabic article shows is stored too",
);

// The preview gets text while it is being typed.
const draft = readDraft({
  title: "",
  summary: "Almost",
  github: "javascript:alert(1)",
  website: "https://exam",
  cover: "https://elsewhere.example/a.png",
  startDate: "2024",
});
assert.deepEqual(
  [draft.title, draft.short_description, draft.github_url, draft.live_url],
  ["", "Almost", null, "https://exam"],
);
assert.deepEqual([draft.featured_image, draft.start_date], [null, null]);
for (const nothing of [undefined, null, "text", 4]) readDraft(nothing);

const older = { version: "2026-01-01T00:00:00.000Z", projects: list };
const newer = { version: "2026-01-02T00:00:00.000Z", projects: list };
assert.equal(newest(undefined, older), older);
assert.equal(newest(older, newer), newer);
assert.equal(newest(newer, older), newer, "a late answer does not win");

assert.ok(isImageName(picture("c", "jpg")));
for (const name of ["x.png", picture("c", "svg"), "../" + picture("c")])
  assert.ok(!isImageName(name), name);
assert.equal(
  imageUrl(picture("c")),
  "http://dashboard.example/case-images/" + picture("c"),
);

// The links page. One wrong field refuses the whole answer.
const { iconNames, LINKS_URL, readLinks } = await import("../src/lib/links.ts");
assert.equal(LINKS_URL, "http://dashboard.example/public/links");
const app = {
  name: "Tic",
  line: "A small game.",
  lineAr: "",
  icon: "/case-images/" + picture("e"),
  appStore: "https://apps.apple.com/app/id1",
  googlePlay: "",
  download: "",
};
const link = { label: "GitHub", labelAr: "", url: "https://github.com/a" };
const page = readLinks({ version, apps: [app], links: [link] });
assert.deepEqual(iconNames(page), [picture("e")]);
readLinks({ version, apps: [], links: [] });
for (const answer of [
  null,
  { error: "Unavailable" },
  { version: null, apps: [], links: [] },
  { version, apps: [] },
  { version, apps: [null], links: [] },
  {
    version,
    apps: [{ ...app, icon: "https://elsewhere.example/a.png" }],
    links: [],
  },
  { version, apps: [{ ...app, download: "javascript:alert(1)" }], links: [] },
  { version, apps: [{ ...app, name: " " }], links: [] },
  { version, apps: [], links: [{ ...link, url: "javascript:alert(1)" }] },
  { version, apps: [], links: [{ ...link, url: "" }] },
])
  assert.throws(() => readLinks(answer), JSON.stringify(answer));

// An answer whose body arrives late must not replace a newer one.
const { readDashboard } = await import("../src/lib/dashboard.ts");
const bodies = [
  new Promise((send) => setTimeout(send, 50, { version: "1" })),
  Promise.resolve({ version: "2" }),
];
const { fetch, console: log } = globalThis;
const answers = bodies.map((body) => ({ ok: true, json: () => body }));
globalThis.fetch = (async () => answers.shift() ?? { ok: false }) as never;
const parse = (answer: unknown) => answer as { version: string };
const read = () => readDashboard("http://dashboard.example/x", parse);
assert.deepEqual(await Promise.all([read(), read()]), [
  { version: "2" },
  { version: "2" },
]);
// During an outage pages keep the last answer, and a fresh read reports it.
const { error } = log;
log.error = () => {};
assert.deepEqual(await read(), { version: "2" });
log.error = error;
await assert.rejects(readDashboard("http://dashboard.example/x", parse, true));
globalThis.fetch = fetch;

console.log("case studies and links: ok");
