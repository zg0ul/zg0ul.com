import { getTechById } from "@/components/TechIcons";
import {
  inLanguage,
  type LocalProject,
  type Project,
} from "@/lib/case-studies";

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
  titleLang: LocalProject["titleLang"];
  short: string;
  shortLang: LocalProject["summaryLang"];
  image: string | null;
  tech: string[];
  groups: string[];
  year: string;
}

export function toCard(project: Project, ar = false): ProjectCardData {
  const p = inLanguage(project, ar);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    titleLang: p.titleLang,
    short: p.short_description,
    shortLang: p.summaryLang,
    image: p.featured_image,
    tech: (p.technologies ?? []).slice(0, 4).map(techName),
    groups: projectGroups(p, ar),
    year: projectYear(p),
  };
}
