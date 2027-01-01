import assert from "node:assert/strict";
import {
  caseTitle,
  relatedProject,
  projectEntries,
} from "../src/lib/seo/project.ts";

assert.equal(
  caseTitle("Notes", "Local Markdown search. Compare drafts.", ["React"]),
  "Notes — Local Markdown search",
);
assert.equal(
  caseTitle("Notes", "أداة للبحث في الملاحظات. تعمل محليًا.", ["React"], true),
  "Notes — أداة للبحث في الملاحظات",
);
assert.equal(
  caseTitle(
    "Notes",
    "A sentence about Next.js that runs too long to be a useful title or snippet on its own.",
    ["Next.js", "SQLite"],
  ),
  "Notes — Next.js & SQLite",
);
assert.equal(
  caseTitle("Notes", "Notes. A second sentence.", ["React"]),
  "Notes — React",
);
assert.equal(
  caseTitle("Notes", "Compares React vs. Vue on slow phones.", ["React"]),
  "Notes — Compares React vs. Vue on slow phones",
);
const a = {
  slug: "alpha",
  technologies: ["Go"],
  categories: ["backend"],
  updated_at: "2026-12-01T00:00:00Z",
  created_at: "2026-11-01T00:00:00Z",
};
const b = { ...a, slug: "beta", technologies: ["Java"] };
const c = {
  ...a,
  slug: "gamma",
  long_description_ar: "دراسة حالة",
  short_description_ar: "ملخّص",
};
assert.equal(projectEntries({ ...c, short_description_ar: " " }).length, 1);
assert.equal(relatedProject([a], a), null);
assert.equal(relatedProject([a, b, c], a)?.slug, "gamma");
assert.equal(relatedProject([a, b, c], b, true)?.slug, "gamma");
assert.deepEqual(
  projectEntries(a).map((p) => p.url),
  ["https://zg0ul.com/projects/alpha"],
);
assert.deepEqual(
  projectEntries(c).map((p) => p.url),
  ["https://zg0ul.com/projects/gamma", "https://zg0ul.com/ar/projects/gamma"],
);
assert.equal(
  projectEntries(c)[1].alternates?.languages["x-default"],
  "https://zg0ul.com/projects/gamma",
);
assert.equal(
  projectEntries({ ...a, updated_at: "invalid" })[0].lastModified,
  undefined,
);
assert.equal(
  projectEntries({ ...a, updated_at: "2999-02-02" })[0].lastModified,
  undefined,
);
console.log("Project discovery examples passed");
