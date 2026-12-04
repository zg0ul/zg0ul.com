"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import WorkStage from "./WorkStage";
import type { ProjectCardData } from "@/lib/projects";

// Filter pills pinned at the top of the work stage, so they stay in reach
// while scrolling through projects.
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
    <WorkStage
      head={
        /* phones: one swipeable row; wider screens wrap */
        <div
          role="group"
          aria-label="Filter projects"
          className="wstage-head -mx-[clamp(16px,4vw,48px)] flex [scrollbar-width:none] gap-2 overflow-x-auto px-[clamp(16px,4vw,48px)] pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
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
              <sup className="text-xs">{count(g)}</sup>
            </button>
          ))}
        </div>
      }
      rows={shown.map((p) => ({
        key: p.slug,
        title: p.title,
        meta: [...p.groups, p.year].join(" · "),
        href: `/projects/${p.slug}`,
        slug: p.slug,
        image: p.image,
        blurb: p.short,
        tags: p.tech.slice(0, 3),
      }))}
    />
  );
}
