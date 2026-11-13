import Image from "next/image";
import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectCardData } from "@/lib/projects";

interface ProjectCardProps {
  project: ProjectCardData;
  /** Shows "01 · Web · 2025" above the title. */
  index?: number;
  /** Tailwind aspect class for the image, e.g. "aspect-[16/10]". */
  aspect?: string;
  sizes?: string;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Image wipes up and settles when scrolled into view (.rv/.clip); zooms on hover.
export default function ProjectCard({
  project: p,
  index,
  aspect = "aspect-[16/10]",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  delay = 0,
  className,
  style,
}: ProjectCardProps) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      data-cur="view"
      transitionTypes={["nav-forward"]}
      className={cn("card rv block", className)}
      style={{ "--d": `${delay}s`, ...style } as React.CSSProperties}
    >
      <ViewTransition name={`project-${p.slug}`} share="morph" default="none">
        <div className={cn("media clip", aspect)}>
          <div className="zoom">
            <div className="inner">
              {p.image ? (
                <Image
                  src={p.image}
                  alt={`${p.title}: ${p.short}`}
                  fill
                  sizes={sizes}
                  className="object-cover"
                />
              ) : (
                <div className="font-display absolute inset-0 flex items-end p-7 text-[clamp(64px,10vw,120px)] leading-[0.9] font-bold tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgb(240_235_216/0.14)]">
                  {p.title}
                </div>
              )}
            </div>
          </div>
        </div>
      </ViewTransition>
      <div
        className="up mt-6 flex items-start justify-between gap-5"
        style={{ "--d": `${delay + 0.25}s` } as React.CSSProperties}
      >
        <div className="min-w-0">
          {index !== undefined && (
            <p className="text-faint mb-2.5 font-mono text-xs">
              <span className="text-neon">
                {String(index + 1).padStart(2, "0")}
              </span>{" "}
              · {p.groups.join(" · ")} · {p.year}
            </p>
          )}
          <h3 className="ctitle font-display text-[clamp(26px,3vw,36px)] leading-tight font-semibold tracking-[-0.035em]">
            {p.title}
          </h3>
          <p className="text-dim mt-2 mb-3.5 line-clamp-3 max-w-[560px] text-base leading-normal">
            {p.short}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <span key={t} className="pill">
                {t}
              </span>
            ))}
            {index === undefined && <span className="pill">{p.year}</span>}
          </div>
        </div>
        <span className="arrowc" aria-hidden="true">
          <ArrowUpRight className="size-[18px]" />
        </span>
      </div>
    </Link>
  );
}
