"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import ProjectCard from "./ProjectCard";
import type { ProjectCardData } from "@/lib/projects";

// Filter pills + grid. Changing the filter re-keys the grid so cards remount
// and MotionRuntime animates them in again.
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
  const feature = filter === "All";

  return (
    <>
      <div
        role="group"
        aria-label="Filter projects"
        className="flex flex-wrap gap-2"
      >
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={filter === g}
            onClick={() => setFilter(g)}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4.5 text-sm transition-[background,border-color,color,transform] duration-300 active:scale-[0.96]",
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

      <div
        key={filter}
        className="mt-16 grid grid-cols-1 items-start gap-x-8 gap-y-18 lg:grid-cols-2"
      >
        {shown.map((p, i) => {
          const big = feature && i === 0;
          const col = feature ? (i - 1) % 2 : i % 2;
          return (
            <ProjectCard
              key={p.id}
              project={p}
              index={i}
              aspect={big ? "aspect-[16/9] lg:aspect-[21/9]" : "aspect-[16/11]"}
              sizes={big ? "100vw" : "(min-width: 1024px) 50vw, 100vw"}
              delay={big ? 0 : col * 0.12}
              className={cn(
                big && "lg:col-span-2",
                !big && col === 1 && "lg:mt-24",
              )}
            />
          );
        })}
      </div>
    </>
  );
}
