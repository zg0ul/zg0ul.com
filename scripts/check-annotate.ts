// Self-check for src/lib/annotate.ts. Run: node scripts/check-annotate.ts
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://abcdefghijklmnop.supabase.co";
const { groupAnnotations, parseAnnotate, addAnnotationNote } = await import("../src/lib/annotate.ts");

const img = "https://abcdefghijklmnop.supabase.co/storage/v1/object/public/p/a.png";
const md = [
  "# Title",
  "```annotate",
  `image: ${img}`,
  "title: First",
  "10,20 | one",
  "150,20 | out of range, skipped",
  "nonsense line",
  "```",
  "",
  "```annotate",
  `image: ${img}`,
  "50.5,60 | two",
  "```",
  "",
  "Between",
  "",
  "```stats",
  "1 | a",
  "```",
  "```annotate",
  "image: https://evil.example/x.png",
  "1,1 | rejected image",
  "```",
].join("\n");

const grouped = groupAnnotations(md);
const fences = [...grouped.matchAll(/```annotate\n([\s\S]*?)\n```/g)].map((m) => m[1]);
assert.equal(fences.length, 2, "two consecutive blocks merge, the third stays alone");

const story = parseAnnotate(fences[0]);
assert.equal(story.length, 2);
assert.deepEqual(story[0], { raw: 0, image: img, title: "First", notes: [{ x: 10, y: 20, text: "one" }] });
assert.deepEqual(story[1].notes, [{ x: 50.5, y: 60, text: "two" }]);
assert.equal(story[1].raw, 1);
assert.equal(parseAnnotate(fences[1]).length, 0, "images outside Supabase storage are dropped");
assert.ok(grouped.includes("```stats\n1 | a\n```"), "other blocks untouched");

const added = addAnnotationNote(md, 1, 33, 44);
assert.ok(added.includes("50.5,60 | two\n33,44 | Note\n```"), "note appended to the second fence");
assert.equal(addAnnotationNote(md, 9, 1, 1), md, "unknown fence: unchanged");

console.log("annotate: ok");
