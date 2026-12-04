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
}

const publicClient = () =>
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
            next: { tags: [PROJECTS_TAG], revalidate: 300 },
          }),
      },
    },
  );

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .order("end_date", { ascending: false, nullsFirst: false });
  if (error) {
    console.error("getProjects:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getProject(slug: string): Promise<Project | null> {
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) console.error("getProject:", error.message);
  return data;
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
};

/** Display groups used by the filters (several DB categories map to "Web"). */
export const projectGroups = (p: Project) => [
  ...new Set((p.categories ?? []).map((c) => CATEGORY_LABELS[c] ?? c)),
];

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

export const toCard = (p: Project): ProjectCardData => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  short: p.short_description,
  image: p.featured_image,
  tech: (p.technologies ?? []).slice(0, 4).map(techName),
  groups: projectGroups(p),
  year: projectYear(p),
});
