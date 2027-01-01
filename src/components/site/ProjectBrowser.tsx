"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ViewTransition,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ArrowUpRight } from "lucide-react";
import Names, { Name } from "@/components/site/Names";
import { Arrival } from "@/components/site/PageArrival";
import { paint, reveal } from "@/lib/dither";
import { cn } from "@/lib/utils";
import { textIn } from "@/lib/case-studies";
import type { ProjectCardData } from "@/lib/project-display";

// One cover in the preview. It stays hidden until its dither is ready, so the
// previous cover never flashes to an empty frame, then resolves into the image.
// `still` skips that for the cover a visitor has just come back to.
function Cover({
  p,
  on,
  still,
}: {
  p: ProjectCardData;
  on: boolean;
  still: boolean;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [wait, setWait] = useState(!!p.image && !still);

  useEffect(() => {
    const c = cv.current;
    if (!c || !p.image || !on || still) return;
    const src = p.image;
    let alive = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWait(false);
      return;
    }
    c.dataset.state = "arm";
    paint(c, src).then(() => {
      if (!alive) return;
      setWait(false);
      reveal(c, src, 520, () => alive);
    });
    return () => {
      alive = false;
      c.dataset.state = "done";
    };
  }, [p.image, on, still]);

  return (
    <span
      className="wp-cover px-cover"
      data-wait={wait ? "" : undefined}
      data-shared={on ? `project-${p.slug}` : undefined}
    >
      {p.image ? (
        <>
          <Image src={p.image} alt="" fill sizes="50vw" className="object-cover" />
          <canvas ref={cv} />
        </>
      ) : (
        <span
          className="project-lettering absolute inset-0"
          lang={p.titleLang}
          dir="ltr"
        >
          {p.title}
        </span>
      )}
    </span>
  );
}

const WIDE = "(min-width: 1024px) and (hover: hover)";
const onWide = (cb: () => void) => {
  const mq = matchMedia(WIDE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// the last filter used, so coming back finds the list as it was left
let kept = "All";

// The work page: every project as one compact row, with filters. On wide
// screens with a mouse, the row under the pointer (or keyboard focus) shows its
// cover, summary and stack beside the list.
export default function ProjectBrowser({
  projects,
  ar,
}: {
  projects: ProjectCardData[];
  ar: boolean;
}) {
  const { how, from } = use(Arrival);
  const [start] = useState(() => ({
    filter: how ? kept : "All",
    slug: projects.find((p) => how && from.endsWith(`/projects/${p.slug}`))?.slug,
  }));
  const [filter, setFilter] = useState(start.filter);
  // right on the first client render, so the preview is there to animate into
  const wide = useSyncExternalStore(
    onWide,
    () => matchMedia(WIDE).matches,
    () => false,
  );
  // [shown now, shown before]: the older cover stays underneath while the new one resolves
  const [[active, before], setActive] = useState([
    start.slug ?? projects[0]?.slug,
    "",
  ]);
  const groups = ["All", ...new Set(projects.flatMap((p) => p.groups))];
  const shown = projects.filter(
    (p) => filter === "All" || p.groups.includes(filter),
  );
  const current = projects.find((p) => p.slug === active);
  const show = (slug: string) =>
    setActive((s) => (s[0] === slug ? s : [slug, s[0]]));

  const pick = (g: string) => {
    setFilter(g);
    kept = g;
    const first = projects.find((p) => g === "All" || p.groups.includes(g));
    if (first) show(first.slug);
  };

  return (
    <div className="wrap">
      <div
        role="group"
        aria-label={ar ? "تصفية المشاريع" : "Filter projects"}
        className="px-filters"
      >
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={filter === g}
            onClick={() => pick(g)}
            className={cn(
              "inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border px-3 text-sm transition-[background,border-color,color,transform] duration-300 active:scale-[0.96] md:px-4.5",
              filter === g
                ? "bg-neon border-neon text-background"
                : "border-line-strong text-body hover:border-neon/60 hover:text-foreground",
            )}
          >
            {g === "All" ? ar ? "الكل" : "All" : <Name>{g}</Name>}
            <sup className="text-xs">
              {g === "All"
                ? projects.length
                : projects.filter((p) => p.groups.includes(g)).length}
            </sup>
          </button>
        ))}
      </div>

      <div className="px">
        <ul
          key={filter}
          className="px-list"
          data-still={how && filter === start.filter ? "" : undefined}
        >
          {shown.map((p, i) => (
            <li
              key={p.slug}
              className="px-row"
              data-on={p.slug === active ? "" : undefined}
              style={{ "--i": i } as React.CSSProperties}
              onPointerEnter={() => show(p.slug)}
              onFocus={() => show(p.slug)}
            >
              <ViewTransition
                name={wide ? undefined : `project-${p.slug}`}
                share="morph"
                default="none"
              >
                {p.image ? (
                  <span className="px-thumb" data-shared={`project-${p.slug}`}>
                    <Image
                      src={p.image}
                      alt=""
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span
                    className="px-thumb project-lettering"
                    lang={p.titleLang}
                    dir="ltr"
                    aria-hidden="true"
                  >
                    {p.title}
                  </span>
                )}
              </ViewTransition>
              <h3 className="px-title">
                <Link
                  prefetch={false}
                  href={`${ar ? "/ar" : ""}/projects/${p.slug}`}
                  transitionTypes={["nav-forward"]}
                >
                  <ViewTransition
                    name={`project-title-${p.slug}`}
                    share="morph"
                    default="none"
                  >
                    <bdi
                      lang={p.titleLang}
                      className="inline-block"
                      data-shared={`project-title-${p.slug}`}
                    >
                      {p.title}
                    </bdi>
                  </ViewTransition>
                </Link>
              </h3>
              <p className="px-meta">
                <Names names={p.groups} year={p.year} />
              </p>
              <p className="px-blurb" {...textIn(p.shortLang)}>
                {p.short}
              </p>
              <ArrowUpRight
                className="px-go"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>

        {/* a visual echo of the active row, which already holds the link and the text */}
        <div className="px-view" aria-hidden="true">
          {wide && current && (
            <Link
              href={`${ar ? "/ar" : ""}/projects/${current.slug}`}
              tabIndex={-1}
              transitionTypes={["nav-forward"]}
            >
              <span className="px-stack">
                {projects
                  .filter((p) => p.slug === before || p.slug === active)
                  .sort((a, b) => Number(a.slug === active) - Number(b.slug === active))
                  .map((p) => (
                    <ViewTransition
                      key={p.slug}
                      name={p.slug === active ? `project-${p.slug}` : undefined}
                      share="morph"
                      default="none"
                    >
                      <Cover
                        p={p}
                        on={p.slug === active}
                        still={p.slug === start.slug && !before}
                      />
                    </ViewTransition>
                  ))}
              </span>
              <p className="px-meta">
                <Names names={current.groups} year={current.year} />
              </p>
              <p className="wp-blurb" {...textIn(current.shortLang)}>
                {current.short}
              </p>
              <ul className="wp-tags">
                {current.tech.map((t) => (
                  <li key={t}>
                    <Name>{t}</Name>
                  </li>
                ))}
              </ul>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
