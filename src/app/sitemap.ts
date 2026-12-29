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
    // An Arabic project page is listed once it has its own article
    ...projects.flatMap((p) => {
      const pair = languages("/projects/" + p.slug);
      const lastModified = p.updated_at ?? p.created_at;
      return p.long_description_ar
        ? [pair.en, pair.ar].map((url) => ({
            url,
            lastModified,
            alternates: { languages: pair },
          }))
        : { url: pair.en, lastModified };
    }),
    ...pages.flatMap((path) => {
      const pair = languages(path);
      return [pair.en, pair.ar].map((url) => ({
        url,
        alternates: { languages: pair },
      }));
    }),
  ];
}
