import HomeHero from "@/sections/home/HomeHero";
import SelectedWork from "@/sections/home/SelectedWork";
import ExperienceList from "@/sections/home/ExperienceList";
import Numbers from "@/sections/home/Numbers";
import Contact from "@/sections/home/Contact";
import type { WorkRow } from "@/components/site/WorkIndex";
import { experience, roleAnchor } from "@/content/profile";
import { getProjects, toCard } from "@/lib/projects";

export const revalidate = 300;

export default async function HomePage() {
  const projects = await getProjects();
  // Featured first (admin-controlled), topped up with the most recent to fill 4 slots.
  const selected = [
    ...projects.filter((p) => p.featured),
    ...projects.filter((p) => !p.featured),
  ]
    .slice(0, 4)
    .map(toCard);

  // Current and previous jobs lead the list; they open their experience row.
  const roles: WorkRow[] = experience
    .filter((r) => r.highlights)
    .map((r) => ({
      key: roleAnchor(r.company),
      title: r.company,
      meta: [r.meta, r.period].filter(Boolean).join(" · "),
      href: `#${roleAnchor(r.company)}`,
      role: { title: `${r.title} · ${r.period}`, facts: r.highlights! },
    }));
  const rows: WorkRow[] = [
    ...roles,
    ...selected.map((p) => ({
      key: p.slug,
      title: p.title,
      meta: [...p.groups, p.year].join(" · "),
      href: `/projects/${p.slug}`,
      slug: p.slug,
      image: p.image,
    })),
  ];

  return (
    <>
      <HomeHero />
      <SelectedWork rows={rows} total={projects.length} />
      <ExperienceList />
      <Numbers />
      <Contact />
    </>
  );
}
