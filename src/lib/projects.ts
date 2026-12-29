import { validProjectSlug, hasProjectText } from "@/lib/project-slug";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { getTechById } from "@/components/TechIcons";

export const PROJECTS_TAG = "projects";

// Public, read-only project data for the site. Uses the anon key (RLS allows
// reads) and no cookies, so pages using it can be statically cached.

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  long_description: string | null;
  featured_image: string | null;
  github_url: string | null;
  live_url: string | null;
  categories: string[] | null;
  technologies: string[] | null;
  featured: boolean;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string | null;
  display_order?: number;
  gallery_images?: string[];
}

const publicClient = (fresh: boolean) =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      // Tag every query so admin writes can invalidate the data cache
      // (revalidateTag(PROJECTS_TAG)); otherwise a rebuild or revalidation
      // can reuse a cached response that's still within its 5-minute window.
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: { tags: [PROJECTS_TAG], revalidate: fresh ? 0 : 300 },
          }),
      },
    },
  );

const local = process.env.M02_LOCAL === "1";

type Row = Project & Record<string, unknown>;

// The original schema publishes by anonymous row-level access. Require
// affirmative publication if the database also supplies a publication flag.
// Only pass through the public project fields, never the whole database row.
function published(row: Row): boolean {
  return (
    validProjectSlug(row.slug) &&
    hasProjectText(row.title) &&
    hasProjectText(row.short_description) &&
    (!("published" in row) || row.published === true) &&
    (!("is_published" in row) || row.is_published === true) &&
    (!("status" in row) || row.status === "published") &&
    (!("visibility" in row) || row.visibility === "public") &&
    (!("is_public" in row) || row.is_public === true) &&
    (!("draft" in row) || row.draft === false) &&
    (!("is_draft" in row) || row.is_draft === false) &&
    (!("published_at" in row) ||
      (typeof row.published_at === "string" &&
        Date.parse(row.published_at) <= Date.now()))
  );
}

function publicFields(row: Row): Project {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    short_description: row.short_description,
    long_description: row.long_description,
    featured_image: row.featured_image || null,
    github_url: row.github_url || null,
    live_url: row.live_url || null,
    categories: row.categories,
    technologies: row.technologies,
    featured: row.featured,
    start_date: row.start_date,
    end_date: row.end_date,
    created_at: row.created_at,
    updated_at: row.updated_at,
    display_order: row.display_order,
    gallery_images: row.gallery_images,
  };
}

async function cmsRows(fresh: boolean): Promise<Row[]> {
  if (local) return JSON.parse(process.env.M021_PUBLIC_FIXTURE ?? "[]");
  const { data, error } = await publicClient(fresh)
    .from("projects")
    .select("*")
    .order("end_date", { ascending: false, nullsFirst: false });
  // A failed refresh must not replace the last good catalog with an empty one.
  if (error) throw new Error("Published project query failed");
  return data;
}

export async function publicCmsProject(id: string) {
  if (local) return (await publicCmsProjects()).find((p) => p.id === id);
  const { data, error } = await publicClient(true)
    .from("projects")
    .select("*")
    .eq("id", id)
    .limit(1);
  if (error) throw new Error("Published project query failed");
  const row = data?.[0];
  return row && published(row) ? publicFields(row) : undefined;
}
export async function publicCmsProjects() {
  return (await cmsRows(true))
    .filter(published)
    .map(publicFields)
    .sort(
      (a, b) =>
        (a.display_order ?? Infinity) - (b.display_order ?? Infinity) ||
        b.created_at.localeCompare(a.created_at),
    );
}

// The CMS decides what is published and holds every word of project text. It is
// English only, so the Arabic pages show the same text inside Arabic labels.
export const getProjects = cache(async (fresh = false): Promise<Project[]> => {
  const source = await cmsRows(fresh);
  const blocked = new Set(
    source.filter((row) => !published(row)).map((row) => row.slug),
  );
  const bySlug = new Map<string, Project>();
  for (const row of source)
    if (!blocked.has(row.slug) && !bySlug.has(row.slug))
      bySlug.set(row.slug, publicFields(row));
  return [...bySlug.values()];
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
 *  without bundling supabase-js or the tech icon set. */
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
