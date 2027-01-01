import { getProjects } from "@/lib/projects";
import { projectEntries } from "@/lib/seo/project";

export const dynamic = "force-dynamic";

export async function GET() {
  if (process.env.PORTFOLIO_PHASE !== "future") {
    return new Response(null, {
      status: 404,
      headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
    });
  }
  // Fixed HTTPS origin and validated single-segment slugs only. Never interpolate
  // a request Host, free-form CMS field or query string into XML.
  const projects = await getProjects(true);
  const entries = projects
    .flatMap(projectEntries)
    .map(({ url, lastModified, alternates }) => {
      const links = Object.entries(alternates?.languages ?? {})
        .map(
          ([lang, href]) =>
            `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`,
        )
        .join("");
      const date = lastModified
        ? `<lastmod>${new Date(lastModified).toISOString()}</lastmod>`
        : "";
      return `<url><loc>${url}</loc>${links}${date}</url>`;
    });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>`,
    {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "no-store",
      },
    },
  );
}
