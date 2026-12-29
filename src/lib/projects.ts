import { cache } from "react";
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
