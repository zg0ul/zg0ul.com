import { cache } from "react";
import { CASES_URL, readAnswer, type Project } from "@/lib/case-studies";
import { readDashboard } from "@/lib/dashboard";

export type { Project };

// The dashboard decides what is published and holds every word of project text.
export const getProjects = cache(async (fresh = false): Promise<Project[]> => {
  if (process.env.M02_LOCAL === "1")
    return JSON.parse(process.env.M021_PUBLIC_FIXTURE ?? "[]");
  return (await readDashboard(CASES_URL, readAnswer, fresh)).projects;
});
export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug) ?? null;
}
