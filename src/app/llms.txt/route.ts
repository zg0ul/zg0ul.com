// /llms.txt (llmstxt.org): a plain-Markdown index of the site for AI agents.
// Experimental convenience only. Google Search ignores it, and no assistant
// promises to read it; the HTML pages, JSON-LD and sitemap are what count.
// Built from the same content as the pages, so it can't drift from them.
import { awards, contact, education, experience } from "@/content/profile";
import { getProjects } from "@/lib/projects";

export const revalidate = 300;

const SITE = "https://zg0ul.com";

export async function GET() {
  const projects = await getProjects();
  const body = `# Mohammad Zgoul

> Mohammad Zgoul (zg0ul) is a full-stack engineer in ${contact.location}. He builds web platforms, mobile apps and the AI features inside them, working end to end from the database to the UI.

## Experience

${experience.map((r) => `- ${r.title}, ${r.company} (${r.period.replace(" — ", " to ")}): ${r.short}`).join("\n")}

## Education

- ${education.degree}, ${education.school} (${education.period.replace(" — ", " to ")}), GPA ${education.gpa}

## Awards

${awards.map((a) => `- ${a.place} place, ${a.title}, ${a.where}`).join("\n")}

## Pages

- [About](${SITE}/about): background, awards, education and tools
- [Résumé](${SITE}/resume): résumé, with a PDF download (${SITE}${contact.resumePdf})
- [Projects](${SITE}/projects): all projects
- [Links](${SITE}/links): apps to download and social profiles

## Projects

${projects.map((p) => `- [${p.title}](${SITE}/projects/${p.slug}): ${p.short_description}`).join("\n")}

## Contact

- Email: ${contact.email}
${contact.profiles.map((u) => `- ${u}`).join("\n")}
`;
  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
