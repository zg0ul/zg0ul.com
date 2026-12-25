import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/projects";

// Static pages carry no lastModified: a fake "now" on every request teaches
// crawlers to ignore the field. Projects use their real updated_at.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: "https://zg0ul.com", priority: 1 },
    { url: "https://zg0ul.com/about", priority: 0.9 },
    { url: "https://zg0ul.com/projects", priority: 0.9 },
    { url: "https://zg0ul.com/resume", priority: 0.8 },
    { url: "https://zg0ul.com/links", priority: 0.5 },
    ...projects.map((p) => ({
      url: `https://zg0ul.com/projects/${p.slug}`,
      lastModified: p.updated_at ?? p.created_at,
      priority: 0.7,
    })),
  ];
}
