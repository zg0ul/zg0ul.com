import HomeHero from "@/sections/home/HomeHero";
import Hello from "@/sections/home/Hello";
import SelectedWork from "@/sections/home/SelectedWork";
import ExperienceList from "@/sections/home/ExperienceList";
import Numbers from "@/sections/home/Numbers";
import Contact from "@/sections/home/Contact";
import Toolbox from "@/sections/home/Toolbox";
import type { WorkRow } from "@/components/site/WorkStage";
import { toCard } from "@/lib/project-display";
import { getProjects } from "@/lib/projects";

export default async function HomePage({ ar }: { ar: boolean }) {
  const projects = await getProjects();
  const selected = [
    ...projects.filter((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ]
    .slice(0, 4)
    .map((p) => toCard(p, ar));

  const rows: WorkRow[] = selected.map((p) => ({
    key: p.slug,
    title: p.title,
    titleLang: p.titleLang,
    groups: p.groups,
    year: p.year,
    href: `${ar ? "/ar" : ""}/projects/${p.slug}`,
    slug: p.slug,
    image: p.image,
    blurb: p.short,
    blurbLang: p.shortLang,
    tags: p.tech.slice(0, 3),
  }));

  return (
    <>
      <HomeHero ar={ar} />
      <SelectedWork ar={ar} rows={rows} total={projects.length} />
      <Hello ar={ar} />
      {/* experience and numbers turn the page light */}
      <div data-tone="light" className="tone-light">
        <ExperienceList ar={ar} />
        <Numbers ar={ar} />
      </div>
      <Toolbox ar={ar} />
      <Contact ar={ar} />
    </>
  );
}
