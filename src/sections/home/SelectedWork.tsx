import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHead from "@/components/site/SectionHead";
import ProjectCard from "@/components/site/ProjectCard";
import type { ProjectCardData } from "@/lib/projects";

// Wide/narrow alternating layout: 7/5 then 5/7 columns, right card dropped lower.
const layout = [
  { col: "lg:col-span-7", offset: "", aspect: "aspect-[16/11]" },
  { col: "lg:col-span-5", offset: "lg:mt-30", aspect: "aspect-[5/5]" },
  { col: "lg:col-span-5", offset: "", aspect: "aspect-[5/5]" },
  { col: "lg:col-span-7", offset: "lg:mt-30", aspect: "aspect-[16/11]" },
];

export default function SelectedWork({
  projects,
  total,
}: {
  projects: ProjectCardData[];
  total: number;
}) {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="scroll-mt-24 pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="01"
          label="Selected work"
          title="Things I've built"
          id="work-title"
          className="mb-14"
          aside={
            <Link className="btn btn-g" href="/projects">
              All {total} projects
              <ArrowRight
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </Link>
          }
        />
        <div className="grid grid-cols-1 gap-x-7 gap-y-14 lg:grid-cols-12">
          {projects.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              aspect={layout[i % 4].aspect}
              sizes="(min-width: 1024px) 60vw, 100vw"
              delay={i % 2 ? 0.1 : 0}
              className={`${layout[i % 4].col} ${layout[i % 4].offset}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
