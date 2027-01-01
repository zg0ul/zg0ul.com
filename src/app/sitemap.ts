import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";
import { languages, projectEntries } from "@/lib/seo/project";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The future primary host owns a separate, live project sitemap.
  if (process.env.PORTFOLIO_PHASE !== "current") return [];
  const projects = await getProjects();
  const pages = ["/", "/about", "/projects", "/resume", "/links"];
  return [
    ...projects.flatMap(projectEntries),
    ...pages.flatMap((path) => {
      const pair = languages(path);
      return [pair.en, pair.ar].map((url) => ({
        url,
        alternates: { languages: pair },
      }));
    }),
  ];
}
