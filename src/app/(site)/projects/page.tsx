import type { Metadata } from "next";
import { pageSocial } from "@/lib/og/meta";
import LetterRise from "@/components/site/LetterRise";
import ResolveHeading from "@/components/site/ResolveHeading";
import ProjectBrowser from "@/components/site/ProjectBrowser";
import { getProjects, toCard } from "@/lib/projects";

export const revalidate = 300;

const description =
  "Mobile apps, web platforms, AI tools and hardware by Mohammad Zgoul: personal builds, internship work and competition entries.";

export const metadata: Metadata = {
  title: "Projects",
  description,
  ...pageSocial("Projects", description, "/projects"),
};

export default async function ProjectsPage() {
  const projects = (await getProjects()).map(toCard);

  return (
    <>
      <section
        aria-labelledby="pj-title"
        data-dither="1"
        className="relative pt-16 pb-6"
      >
        <div className="wrap relative">
          <p
            className="kicker hero-in mb-5"
            style={{ "--d": "0.1s" } as React.CSSProperties}
          >
            Work · {projects.length} projects
          </p>
          <ResolveHeading>
            <LetterRise
              as="h1"
              id="pj-title"
              hero
              lines="Projects."
              step={0.045}
              start={0.1}
              className="font-display text-[clamp(76px,15vw,220px)] leading-[0.82] font-[750] tracking-[-0.045em]"
            />
          </ResolveHeading>
          <p
            className="hero-in text-body mt-11 max-w-[520px] text-[19px] leading-relaxed"
            style={{ "--d": "0.55s" } as React.CSSProperties}
          >
            Mobile apps, web platforms, AI tools and hardware: personal builds,
            internship work and competition entries.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="pl-title"
        data-dither="0.3"
        className="pt-8 pb-24 md:pb-36"
      >
        <h2 id="pl-title" className="sr-only">
          All projects
        </h2>
        {/* no transform wrapper here: the stage inside pins with position: sticky */}
        <div className="hero-in-fade">
          <ProjectBrowser projects={projects} />
        </div>
      </section>
    </>
  );
}
