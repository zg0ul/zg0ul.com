import type { Metadata } from "next";
import HomeHero from "@/sections/home/HomeHero";
import Hello from "@/sections/home/Hello";
import SelectedWork from "@/sections/home/SelectedWork";
import ExperienceList from "@/sections/home/ExperienceList";
import Numbers from "@/sections/home/Numbers";
import Contact from "@/sections/home/Contact";
import Toolbox from "@/sections/home/Toolbox";
import type { WorkRow } from "@/components/site/WorkStage";
import { getProjects, toCard } from "@/lib/projects";

export const revalidate = 300;

// Title, description and social fields come from the root layout's defaults.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const projects = await getProjects();
  // Featured first (admin-controlled), topped up with the most recent to fill 4 slots.
  const selected = [
    ...projects.filter((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ]
    .slice(0, 4)
    .map(toCard);

  const rows: WorkRow[] = selected.map((p) => ({
    key: p.slug,
    title: p.title,
    meta: [...p.groups, p.year].join(" · "),
    href: `/projects/${p.slug}`,
    slug: p.slug,
    image: p.image,
    blurb: p.short,
    tags: p.tech.slice(0, 3),
  }));

  return (
    <>
      <HomeHero />
      <Hello />
      <SelectedWork rows={rows} total={projects.length} />
      {/* experience and numbers turn the page light */}
      <div data-tone="light" className="tone-light">
        <ExperienceList />
        <Numbers />
      </div>
      <Toolbox />
      <Contact />
    </>
  );
}
