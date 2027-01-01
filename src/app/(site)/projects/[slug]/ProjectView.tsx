import { caseTitle, hasTranslation, relatedProject } from "@/lib/seo/project";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/og/meta";
import JsonLd from "@/components/site/JsonLd";
import ProjectPage from "@/components/site/ProjectPage";
import ProjectTracker from "@/components/projects/ProjectTracker";
import { inLanguage } from "@/lib/case-studies";
import { techName } from "@/lib/project-display";
import { projectGraph } from "@/lib/seo/jsonld";
import { getProject, getProjects } from "@/lib/projects";

type Params = Promise<{ slug: string }>;

export async function projectParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function projectMetadata(
  params: Params,
  ar: boolean,
): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project)
    return { title: ar ? "المشروع غير موجود" : "Project not found" };
  const p = inLanguage(project, ar);
  const image =
    p.featured_image && !p.featured_image.startsWith("/_next/")
      ? [p.featured_image]
      : undefined;
  return pageMeta(
    caseTitle(
      p.title,
      p.short_description,
      (p.technologies ?? []).map(techName),
      ar && p.summaryLang === "ar",
    ),
    p.short_description,
    `/projects/${slug}`,
    ar,
    image,
    hasTranslation(project),
  );
}

export default async function ProjectView({
  params,
  ar,
}: {
  params: Params;
  ar: boolean;
}) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const next = relatedProject(all, project, ar);

  return (
    <>
      <JsonLd data={projectGraph(project, ar)} />
      {process.env.M02_LOCAL !== "1" && (
        <ProjectTracker project={{ slug, title: project.title }} />
      )}
      <ProjectPage
        project={inLanguage(project, ar)}
        next={next && inLanguage(next, ar)}
        ar={ar}
      />
    </>
  );
}
