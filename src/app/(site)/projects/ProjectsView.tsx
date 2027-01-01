import JsonLd from "@/components/site/JsonLd";
import { collectionGraph } from "@/lib/seo/jsonld";
import LetterRise from "@/components/site/LetterRise";
import ResolveHeading from "@/components/site/ResolveHeading";
import ProjectBrowser from "@/components/site/ProjectBrowser";
import { toCard } from "@/lib/project-display";
import { getProjects } from "@/lib/projects";

export default async function ProjectsPage({ ar }: { ar: boolean }) {
  const projects = (await getProjects()).map((p) => toCard(p, ar));

  return (
    <>
      <JsonLd data={collectionGraph(ar)} />
      <section
        aria-labelledby="pj-title"
        data-dither="0.3"
        className="relative pt-8 lg:pt-12"
      >
        <div className="wrap relative lg:grid lg:grid-cols-2 lg:items-end lg:gap-x-12">
          <p
            className="kicker hero-in mb-4 lg:col-span-2"
            style={{ "--d": "0.1s" } as React.CSSProperties}
          >
            {ar
              ? `أعمالي · ${projects.length} ${projects.length > 10 ? "مشروعًا" : "مشاريع"}`
              : `Work · ${projects.length} projects`}
          </p>
          <ResolveHeading>
            <LetterRise
              as="h1"
              id="pj-title"
              hero
              lines={ar ? "مشاريعي." : "Projects."}
              step={0.045}
              start={0.1}
              className="font-display text-[clamp(64px,8.5vw,128px)] leading-[0.9] font-bold tracking-[-0.04em]"
            />
          </ResolveHeading>
          <p
            className="hero-in font-reading text-body mt-6 max-w-[42ch] text-lg leading-normal font-normal lg:mt-0 lg:mb-1 lg:justify-self-end"
            style={{ "--d": "0.55s" } as React.CSSProperties}
          >
            {ar
              ? "تطبيقات موبايل ومنصات ويب وأدوات ذكاء اصطناعي وأجهزة طوّرتها في مشاريعي الشخصية وأثناء التدريب والمسابقات."
              : "Mobile apps, web platforms, AI tools and hardware from personal projects, internships and competitions."}
          </p>
        </div>
      </section>

      <section
        aria-labelledby="pl-title"
        data-dither="0.15"
        className="pt-10 pb-24 md:pb-36 lg:pt-14"
      >
        <h2 id="pl-title" className="sr-only">
          {ar ? "كل المشاريع" : "All projects"}
        </h2>
        {/* no transform wrapper here: the preview inside is position: sticky */}
        <div className="hero-in-fade">
          <ProjectBrowser ar={ar} projects={projects} />
        </div>
      </section>
    </>
  );
}
