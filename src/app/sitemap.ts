import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";
import { languages } from "@/lib/og/meta";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The future primary host owns a separate, live project sitemap.
  if (process.env.PORTFOLIO_PHASE !== "current") return [];
  const projects = await getProjects();
  const pages = [
    "/",
    "/about",
    "/projects",
    "/resume",
    "/links",
  ];
  return [
    // English only: the Arabic project pages show the same English text
    ...projects.map((p) => ({
      url: languages("/projects/" + p.slug).en,
      lastModified: p.updated_at ?? p.created_at,
    })),
    ...pages.flatMap((path) => {
      const pair = languages(path);
      return [pair.en, pair.ar].map((url) => ({
        url,
        alternates: { languages: pair },
      }));
    }),
  ];
}
