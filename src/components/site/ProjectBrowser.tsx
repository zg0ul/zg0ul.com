"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import WorkIndex from "./WorkIndex";
import type { ProjectCardData } from "@/lib/projects";

// Filter pills + the work index. Changing the filter re-keys the index so
// rows (and their phone thumbnails) start fresh.
export default function ProjectBrowser({
  projects,
}: {
  projects: ProjectCardData[];
}) {
  const [filter, setFilter] = useState("All");
  const groups = ["All", ...new Set(projects.flatMap((p) => p.groups))];
  const count = (g: string) =>
    g === "All"
      ? projects.length
      : projects.filter((p) => p.groups.includes(g)).length;
  const shown =
    filter === "All"
      ? projects
      : projects.filter((p) => p.groups.includes(filter));

  return (
    <>
      {/* phones: one swipeable row; wider screens wrap */}
      <div
        role="group"
        aria-label="Filter projects"
        className="-mx-[clamp(16px,4vw,48px)] flex gap-2 overflow-x-auto px-[clamp(16px,4vw,48px)] pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
      >
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={filter === g}
            onClick={() => setFilter(g)}
            className={cn(
              "inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border px-4.5 text-sm transition-[background,border-color,color,transform] duration-300 active:scale-[0.96]",
              filter === g
                ? "bg-neon border-neon text-background"
                : "border-line-strong text-body hover:border-neon/60 hover:text-foreground",
            )}
          >
            {g}
            <sup className="font-mono text-[10px] opacity-65">{count(g)}</sup>
          </button>
        ))}
      </div>

      <div className="mt-12">
        <WorkIndex
          key={filter}
          variant="gallery"
          rows={shown.map((p) => ({
            key: p.slug,
            title: p.title,
            meta: [...p.groups, p.year].join(" · "),
            href: `/projects/${p.slug}`,
            slug: p.slug,
            image: p.image,
          }))}
        />
      </div>
    </>
  );
}
