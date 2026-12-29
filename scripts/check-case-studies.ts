// Self-check for src/lib/case-studies.ts. Run: pnpm cases:check
import assert from "node:assert/strict";

process.env.DASHBOARD_URL = "http://dashboard.example";
const { CASES_URL, imageNames, imageUrl, isImageName, newest, readAnswer } =
  await import("../src/lib/case-studies.ts");

const picture = (letter: string, type = "png") =>
  `${letter.repeat(64)}.${type}`;
const example = (slug: string, endDate: string | null, more = {}) => ({
  slug,
  title: "Example",
  summary: "A made-up case study.",
  article: "",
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
  [{ error: "Unavailable" }, "an error answer"],
  [{ version, cases: [] }, "an empty list must not empty the site"],
  [{ version: null, cases: [example("ok", null)] }, "no version"],
  [{ version, cases: [null] }, "a missing case study"],
] as const)
  assert.throws(() => readAnswer(answer), why);

// One wrong field refuses the whole list, whichever field it is.
const wrong: Record<keyof ReturnType<typeof example>, unknown[]> = {
  slug: ["../admin", "opengraph-image", ""],
  title: [" ", 1],
  summary: ["", null],
  article: [42, null],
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

console.log("case studies: ok");
