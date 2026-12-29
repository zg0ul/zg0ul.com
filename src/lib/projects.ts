import { cache } from "react";
import { getTechById } from "@/components/TechIcons";
import {
  CASES_URL,
  newest,
  readAnswer,
  type Project,
  type Snapshot,
} from "@/lib/case-studies";

export type { Project };
export const PROJECTS_TAG = "projects";

// The newest list that arrived in one piece. Pages and API routes are bundled
// apart, so a variable in this file would exist once for each of them.
const memory = globalThis as { caseStudies?: Snapshot };

async function readDashboard(fresh: boolean) {
  const response = await fetch(CASES_URL, {
    // An older dashboard, or a mistake in its sign-in, answers with a redirect.
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    next: { tags: [PROJECTS_TAG], revalidate: fresh ? 0 : 300 },
  });
  if (!response.ok)
    throw new Error(`The dashboard answered ${response.status}`);
  const read = readAnswer(await response.json());
  memory.caseStudies = newest(memory.caseStudies, read);
  return memory.caseStudies.projects;
}

// The dashboard decides what is published and holds every word of project text.
// It is English only, so the Arabic pages show the same text inside Arabic labels.
// A fresh read reports a failure. Pages use the last good list instead, because
// a refresh drops their stored copies and they may be rebuilt during an outage.
export const getProjects = cache(async (fresh = false): Promise<Project[]> => {
  if (process.env.M02_LOCAL === "1")
    return JSON.parse(process.env.M021_PUBLIC_FIXTURE ?? "[]");
  try {
    return await readDashboard(fresh);
  } catch (error) {
    if (fresh || !memory.caseStudies) throw error;
    console.error("Showing the last case studies that arrived:", error);
    return memory.caseStudies.projects;
  }
});
export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}

export const techName = (id: string) => getTechById(id)?.name ?? id;

export const projectYear = (p: Project) =>
  (p.end_date ?? p.start_date ?? p.created_at).slice(0, 4);

const CATEGORY_LABELS: Record<string, string> = {
  fullstack: "Web",
  frontend: "Web",
  backend: "Web",
  web: "Web",
  mobile: "Mobile",
  engineering: "Hardware",
  hardware: "Hardware",
  ai: "AI",
  game: "Game",
  devops: "DevOps",
};

/** Display groups used by the filters (several DB categories map to "Web"). */
const groupsAr: Record<string, string> = {
  Web: "ويب",
  Mobile: "موبايل",
  AI: "ذكاء اصطناعي",
  Hardware: "أجهزة",
  Game: "ألعاب",
};
export const projectGroups = (p: Project, ar = false) =>
  [...new Set((p.categories ?? []).map((c) => CATEGORY_LABELS[c] ?? c))].map(
    (group) => (ar ? (groupsAr[group] ?? group) : group),
  );

/** Plain, serializable card data so cards can render in client components
 *  without bundling the tech icon set. */
export interface ProjectCardData {
  id: string;
  slug: string;
  title: string;
  short: string;
  image: string | null;
  tech: string[];
  groups: string[];
  year: string;
}

export const toCard = (p: Project, ar = false): ProjectCardData => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  short: p.short_description,
  image: p.featured_image,
  tech: (p.technologies ?? []).slice(0, 4).map(techName),
  groups: projectGroups(p, ar),
  year: projectYear(p),
});
