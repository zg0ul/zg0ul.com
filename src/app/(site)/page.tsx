import HomeHero from "@/sections/home/HomeHero";
import SelectedWork from "@/sections/home/SelectedWork";
import ExperienceList from "@/sections/home/ExperienceList";
import Numbers from "@/sections/home/Numbers";
import Contact from "@/sections/home/Contact";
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

  return (
    <>
      <HomeHero />
      <SelectedWork projects={selected} total={projects.length} />
      <ExperienceList />
      <Numbers />
      <Contact />
    </>
  );
}
