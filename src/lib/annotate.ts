// Case-study ```annotate blocks: parsing and grouping.
// Pure functions (no React), checked by scripts/check-annotate.ts.
//
// ```annotate
// image: /case-images/<name>.png
// title: The model reads it once.          (optional)
// text: One sentence of context.           (optional)
// 97,19 | Gemini analyses each upload…     (x,y in % of the image | note)
// ```
// Consecutive annotate blocks form one story (a scroll scene on desktop).

const allowedImage = (url: string) =>
  url.startsWith("/") && !url.startsWith("//");
const NOTE = /^(\d{1,3}(?:\.\d+)?)\s*,\s*(\d{1,3}(?:\.\d+)?)\s*\|\s*(.+)$/;

export interface AnnoNote {
  x: number;
  y: number;
  text: string;
}
export interface AnnoStep {
  image: string;
  title?: string;
  text?: string;
  notes: AnnoNote[];
}

const lines = (src: string) =>
  src
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Parses one merged annotate fence (steps separated by "---"); bad lines are skipped. */
export function parseAnnotate(src: string): AnnoStep[] {
  return src
    .split(/^---$/m)
    .map((chunk) => {
      const step: AnnoStep = { image: "", notes: [] };
      for (const line of lines(chunk)) {
        const kv = line.match(/^(image|title|text):\s*(.+)$/i);
        const note = line.match(NOTE);
        if (kv) {
          const key = kv[1].toLowerCase() as "image" | "title" | "text";
          if (key === "image") step.image = kv[2].trim();
          else step[key] = kv[2].trim();
        } else if (note) {
          const x = Number(note[1]);
          const y = Number(note[2]);
          if (x <= 100 && y <= 100) step.notes.push({ x, y, text: note[3].trim() });
        }
      }
      return step;
    })
    .filter((st) => st.image && allowedImage(st.image));
}

const FENCE = /^```([\w-]*)[^\n]*\n([\s\S]*?)^```[ \t]*$/gm;

/** Merges runs of consecutive ```annotate fences, separated only by
 *  whitespace, into a single story. */
export function groupAnnotations(md: string) {
  let out = "";
  let last = 0;
  let open: string[] | null = null;
  const flush = () => {
    if (open) out += "```annotate\n" + open.join("\n---\n") + "\n```";
    open = null;
  };
  for (const m of md.matchAll(FENCE)) {
    const between = md.slice(last, m.index);
    if (m[1] === "annotate") {
      const step = m[2];
      if (open && !between.trim()) open.push(step);
      else {
        flush();
        out += between;
        open = [step];
      }
    } else {
      flush();
      out += between + m[0];
    }
    last = m.index! + m[0].length;
  }
  flush();
  return out + md.slice(last);
}
