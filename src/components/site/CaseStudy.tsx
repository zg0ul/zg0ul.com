/* eslint-disable @next/next/no-img-element -- case-study images are arbitrary
   storage URLs with unknown dimensions; plain <img> with lazy loading is right here. */
import ReactMarkdown, {
  type Components,
  type ExtraProps,
} from "react-markdown";
import remarkGfm from "remark-gfm";
import AnnotateStory from "./AnnotateStory";
import DitherReveal from "./DitherReveal";
import { groupAnnotations, parseAnnotate } from "@/lib/annotate";

// hast node types, taken from react-markdown so no extra type package is needed.
type Element = NonNullable<ExtraProps["node"]>;
type ElementContent = Element["children"][number];

// Renders a project case study: GitHub-flavored markdown plus content blocks
// written as fenced code blocks with a block name (see BLOCKS below and
// docs in the admin editor). Plain markdown only: nothing is executed.
// Used by the public project page and the admin editor preview.

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** Section index: "##" headings, or "###" when there are none. */
export function outline(markdown: string) {
  const strip = markdown.replace(/```[\s\S]*?```/g, "");
  const h2 = [...strip.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  const list = h2.length
    ? h2
    : [...strip.matchAll(/^###\s+(.+)$/gm)].map((m) => m[1].trim());
  return list.map((t) => ({ title: t.replace(/[`*_~]/g, ""), id: slugify(t) }));
}

const textOf = (n: ElementContent | undefined): string =>
  !n
    ? ""
    : n.type === "text"
      ? n.value
      : "children" in n
        ? n.children.map(textOf).join("")
        : "";

const reactText = (children: React.ReactNode): string =>
  Array.isArray(children)
    ? children.map(reactText).join("")
    : typeof children === "string"
      ? children
      : "";

const lines = (src: string) =>
  src
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

const split = (line: string) => {
  const i = line.indexOf("|");
  return i < 0
    ? [line.trim(), ""]
    : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
};

/** Inline markdown (bold, italics, links, code) inside block text. */
function Inline({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{ p: ({ children }) => <>{children}</> }}
    >
      {children}
    </ReactMarkdown>
  );
}

const CHIP_COLORS = [
  "var(--color-neon)",
  "#7aa7ff",
  "#b48cf0",
  "#e0b15c",
  "#f08c8c",
];

// ---------- blocks ----------

function Stats({ src }: { src: string }) {
  const items = lines(src).map(split);
  return (
    <div className="cs-block grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(150px,1fr))]">
      {items.map(([value, label], i) => (
        <div key={i} className="bcard p-5">
          <p className="font-display text-neon text-[clamp(36px,5vw,52px)] leading-none font-[750] tracking-[-0.04em]">
            {value}
          </p>
          {label && (
            <p className="text-body mt-2 text-sm leading-snug">{label}</p>
          )}
        </div>
      ))}
    </div>
  );
}

function Steps({ src }: { src: string }) {
  const items = lines(src).map(split);
  return (
    <ol className="cs-block grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
      {items.map(([title, body], i) => (
        <li key={i} className="bcard flex flex-col gap-6 p-6">
          <span className="font-display text-neon text-5xl leading-none font-[750] tracking-[-0.045em]">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span>
            <span className="font-display text-foreground block text-2xl leading-tight font-semibold tracking-[-0.03em]">
              {title}
            </span>
            {body && (
              <span className="text-body mt-2 block text-[15px] leading-relaxed">
                <Inline>{body}</Inline>
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Chips({ src }: { src: string }) {
  const groups = lines(src).map((l) => {
    const i = l.indexOf(":");
    return i < 0
      ? { label: "", items: l.split(",") }
      : { label: l.slice(0, i), items: l.slice(i + 1).split(",") };
  });
  return (
    <div className="cs-block flex flex-col gap-5">
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.label && <p className="label mb-2.5">{g.label.trim()}</p>}
          <div className="flex flex-wrap gap-2">
            {g.items
              .map((x) => x.trim())
              .filter(Boolean)
              .map((x) => (
                <span
                  key={x}
                  className="tchip"
                  style={
                    {
                      "--tc": CHIP_COLORS[gi % CHIP_COLORS.length],
                    } as React.CSSProperties
                  }
                >
                  {x}
                </span>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Callout({ src }: { src: string }) {
  return (
    <div className="cs-block border-neon border-l-2 py-1 pl-6">
      <p className="font-display text-foreground text-[clamp(24px,3vw,34px)] leading-[1.2] font-semibold tracking-[-0.03em]">
        <Inline>{src.trim()}</Inline>
      </p>
    </div>
  );
}

function Cards({ src }: { src: string }) {
  const cards = src
    .trim()
    .split(/\n\s*\n/)
    .map((chunk) => {
      const [title, ...rest] = lines(chunk);
      return { title, points: rest.map((r) => r.replace(/^[-*]\s*/, "")) };
    });
  return (
    <div className="cs-block grid gap-3 md:grid-cols-2">
      {cards.map((c, i) => (
        <div key={i} className="bcard p-6">
          <p className="label mb-4">{c.title}</p>
          <ul className="flex flex-col gap-2.5">
            {c.points.map((p, j) => (
              <li
                key={j}
                className="text-body flex gap-2.5 text-[15px] leading-relaxed"
              >
                <span
                  className="bg-neon mt-2.5 size-1.5 flex-none rounded-full"
                  aria-hidden="true"
                />
                <span>
                  <Inline>{p}</Inline>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Gallery({ src }: { src: string }) {
  const items = lines(src).map(split);
  return (
    <div
      className={`cs-block grid gap-3 ${items.length > 1 ? "sm:grid-cols-2" : ""}`}
    >
      {items.map(([url, caption], i) => (
        <figure
          key={i}
          className={items.length === 3 && i === 0 ? "sm:col-span-2" : ""}
        >
          <DitherReveal src={url} layout="flow">
            <img src={url} alt={caption} loading="lazy" className="cs-img" />
          </DitherReveal>
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

const BLOCKS: Record<string, (p: { src: string }) => React.ReactNode> = {
  stats: Stats,
  steps: Steps,
  chips: Chips,
  callout: Callout,
  cards: Cards,
  gallery: Gallery,
};

// ---------- markdown element overrides ----------

const youTubeId = (href?: string) =>
  href?.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/,
  )?.[1];

function components(
  shiftHeadings: boolean,
  onPlace?: (raw: number, x: number, y: number) => void,
): Components {
  const heading = (Tag: "h2" | "h3" | "h4") =>
    function Heading({ children }: { children?: React.ReactNode }) {
      return <Tag id={slugify(reactText(children))}>{children}</Tag>;
    };
  return {
    // The page title is the only h1; markdown starting at "###" is shifted up.
    h1: heading("h2"),
    h2: heading("h2"),
    h3: heading(shiftHeadings ? "h2" : "h3"),
    h4: heading(shiftHeadings ? "h3" : "h4"),
    // A paragraph holding only an image or a YouTube link renders as a block.
    p: ({ node, children }) => {
      const kids = (node?.children ?? []).filter(
        (c) => !(c.type === "text" && !c.value.trim()),
      );
      const only =
        kids.length === 1 && kids[0].type === "element"
          ? (kids[0] as Element)
          : null;
      if (only?.tagName === "img") return <>{children}</>;
      if (only?.tagName === "a" && youTubeId(String(only.properties?.href)))
        return <>{children}</>;
      return <p>{children}</p>;
    },
    img: ({ src, alt, title }) => (
      <figure className="cs-block">
        {typeof src === "string" ? (
          <DitherReveal src={src} layout="flow">
            <img src={src} alt={alt ?? ""} loading="lazy" className="cs-img" />
          </DitherReveal>
        ) : null}
        {(title || alt) && <figcaption>{title || alt}</figcaption>}
      </figure>
    ),
    a: ({ href, children }) => {
      const yt = youTubeId(href);
      if (yt) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="cs-video cs-block"
          >
            <img
              src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`}
              alt=""
              loading="lazy"
            />
            <span className="cs-play" aria-hidden="true" />
            <span className="cs-video-label">
              {/^https?:\/\//.test(reactText(children))
                ? "Watch on YouTube"
                : reactText(children) || "Watch on YouTube"}
            </span>
          </a>
        );
      }
      const external = href?.startsWith("http");
      return (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
    // ```stats / ```steps / ... fences become designed blocks; anything else is code.
    pre: ({ node, children }) => {
      const code = node?.children?.[0] as Element | undefined;
      const cls = code?.properties?.className;
      const lang = (Array.isArray(cls) ? String(cls[0]) : "").replace(
        "language-",
        "",
      );
      if (lang === "annotate") {
        const steps = parseAnnotate(textOf(code));
        return steps.length ? <AnnotateStory steps={steps} onPlace={onPlace} /> : null;
      }
      const Block = BLOCKS[lang];
      return Block ? <Block src={textOf(code)} /> : <pre>{children}</pre>;
    },
  };
}

export default function CaseStudy({
  markdown,
  onPlace,
}: {
  markdown: string;
  /** Editor preview: click an annotated image to add a note there. */
  onPlace?: (raw: number, x: number, y: number) => void;
}) {
  const shift = !/^##\s/m.test(markdown.replace(/```[\s\S]*?```/g, ""));
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={components(shift, onPlace)}
    >
      {groupAnnotations(markdown)}
    </ReactMarkdown>
  );
}
