"use client";

// Inserts case-study content blocks (rendered by components/site/CaseStudy.tsx).
const BLOCKS: { label: string; hint: string; template: string }[] = [
  {
    label: "Stats",
    hint: "Big numbers. One per line: value | label",
    template:
      "```stats\n54+ | screens\n15 | feature modules\n~286 | users\n```",
  },
  {
    label: "Steps",
    hint: "Numbered step cards. One per line: title | description",
    template:
      "```steps\nUpload | Drag and drop up to 10 images.\nAnalyze | Gemini returns tags, objects and colors.\nSearch | Type any word to find matching images.\n```",
  },
  {
    label: "Chips",
    hint: "Tag groups. One group per line: Label: a, b, c",
    template:
      "```chips\nTags: swimming pool, outdoor, luxury\nColors: blue, white, green\n```",
  },
  {
    label: "Callout",
    hint: "A big highlighted statement (supports **bold**)",
    template:
      "```callout\nThe result: **production moved to the rebuild**.\n```",
  },
  {
    label: "Cards",
    hint: "Titled cards with bullet points. Separate cards with a blank line",
    template:
      "```cards\nFrontend\n- Next.js App Router\n- Tailwind\n\nBackend\n- Supabase Postgres\n- Row Level Security\n```",
  },
  {
    label: "Annotated image",
    hint: "Screenshot with numbered notes: image: URL, optional title:/text:, then x,y | note (x,y in % of the image). Click the image in Preview to add a note there. Several blocks in a row become a scroll story.",
    template:
      "```annotate\nimage: https://…\ntitle: What this screen shows\ntext: One sentence of context.\n50,50 | First note\n```",
  },
  {
    label: "Gallery",
    hint: "Image grid. One per line: image URL | caption",
    template:
      "```gallery\nhttps://… | First screenshot\nhttps://… | Second screenshot\n```",
  },
];

export default function BlockPalette({
  onInsert,
}: {
  onInsert: (text: string) => void;
}) {
  return (
    <div className="border-navy-600 bg-surface relative flex flex-wrap items-center gap-1.5 border-b px-3 py-2">
      <span className="label mr-1">Insert block</span>
      {BLOCKS.map((b) => (
        <button
          key={b.label}
          type="button"
          title={b.hint}
          onClick={() => onInsert(`\n\n${b.template}\n\n`)}
          className="border-line text-body hover:border-neon hover:text-neon inline-flex h-8 items-center rounded-full border px-3 text-xs transition-colors"
        >
          {b.label}
        </button>
      ))}
      <details className="text-faint ml-auto text-xs">
        <summary className="hover:text-foreground cursor-pointer list-none">
          Syntax help
        </summary>
        <div className="border-line bg-background absolute right-3 z-20 mt-2 w-[min(420px,90vw)] rounded-2xl border p-4 text-left leading-relaxed shadow-2xl">
          <p className="text-body mb-2">
            Blocks are fenced code blocks named after the block. Regular
            markdown (headings, lists, tables, images, links) works as usual.
          </p>
          <ul className="flex flex-col gap-1.5">
            {BLOCKS.map((b) => (
              <li key={b.label}>
                <span className="text-neon font-mono">
                  {b.template.slice(3, b.template.indexOf("\n"))}
                </span>
                : {b.hint}
              </li>
            ))}
            <li>
              <span className="text-neon font-mono">
                ![alt](url &quot;caption&quot;)
              </span>
              : image with a caption
            </li>
            <li>
              <span className="text-neon font-mono">YouTube link</span> on its
              own line: video card
            </li>
          </ul>
        </div>
      </details>
    </div>
  );
}
