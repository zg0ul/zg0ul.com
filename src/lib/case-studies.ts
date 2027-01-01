// Case studies live in the private dashboard, which decides what is public.
// This file knows its address and the shape of its answer, and nothing about
// Next, so scripts/check-case-studies.ts can run it directly.

const dashboard = process.env.DASHBOARD_URL ?? "https://dashboard.zg0ul.com";
export const DASHBOARD = new URL(dashboard).origin;
export const CASES_URL = new URL("/public/case-studies", dashboard).href;
export const imageUrl = (name: string) =>
  new URL("/case-images/" + name, dashboard).href;

// A picture is named after the hash of its bytes, so it never changes.
const NAME = String.raw`[0-9a-f]{64}\.(?:png|jpg|gif|webp)`;
const wholeName = new RegExp(`^${NAME}$`);
export const isImageName = (name: string) => wholeName.test(name);
export const isImagePath = (path: unknown) =>
  typeof path === "string" &&
  path.startsWith("/case-images/") &&
  isImageName(path.slice(13));

/** Every picture the public pages show. */
export const imageNames = (projects: Project[]) => [
  ...new Set(
    projects.flatMap((p) =>
      [
        ...`${p.featured_image}\n${p.long_description}\n${p.long_description_ar}`.matchAll(
          new RegExp(`/case-images/(${NAME})`, "g"),
        ),
      ].map((match) => match[1]),
    ),
  ),
];

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  long_description: string | null;
  /** Null where no Arabic has been written yet. */
  title_ar: string | null;
  short_description_ar: string | null;
  long_description_ar: string | null;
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

const string = (v: unknown) => typeof v === "string";
const text = (v: unknown) => string(v) && (v as string).trim() !== "";
const like = (re: RegExp) => (v: unknown) => string(v) && re.test(v as string);
export const time = like(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/);
const day = (v: unknown) => v === null || like(/^\d{4}-\d\d-\d\d$/)(v);
const link = like(/^(?:https?:\/\/\S+)?$/);
// A dashboard from before Arabic text leaves these out.
const arabic = (v: unknown) => v === undefined || string(v);
const tags = (v: unknown) => Array.isArray(v) && v.every(text);

// Every field a page uses, and what it must look like.
const fields: Record<keyof CaseStudy, (v: unknown) => boolean> = {
  // A slug occupies exactly one URL segment, including in the XML feed.
  slug: like(/^(?!opengraph-image(?:-|$))[a-z0-9_][a-z0-9_-]*$/i),
  title: text,
  summary: text,
  article: string,
  titleAr: arabic,
  summaryAr: arabic,
  articleAr: arabic,
  cover: like(new RegExp(`^(?:/case-images/${NAME})?$`)),
  github: link,
  website: link,
  categories: tags,
  technologies: tags,
  featured: (v: unknown) => typeof v === "boolean",
  startDate: day,
  endDate: day,
  createdAt: time,
  updatedAt: time,
};
interface CaseStudy {
  slug: string;
  title: string;
  summary: string;
  article: string;
  titleAr?: string;
  summaryAr?: string;
  articleAr?: string;
  cover: string;
  github: string;
  website: string;
  categories: string[];
  technologies: string[];
  featured: boolean;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
}

const isCase = (c: unknown): c is CaseStudy =>
  typeof c === "object" &&
  c !== null &&
  Object.entries(fields).every(([name, valid]) => valid(c[name as never]));

const toProject = (c: CaseStudy): Project => ({
  id: c.slug,
  slug: c.slug,
  title: c.title,
  short_description: c.summary,
  long_description: c.article || null,
  title_ar: c.titleAr?.trim() || null,
  short_description_ar: c.summaryAr?.trim() || null,
  long_description_ar: c.articleAr?.trim() || null,
  featured_image: c.cover || null,
  github_url: c.github || null,
  live_url: c.website || null,
  categories: c.categories,
  technologies: c.technologies,
  featured: c.featured,
  start_date: c.startDate,
  end_date: c.endDate,
  created_at: c.createdAt,
  updated_at: c.updatedAt,
});

/** A draft can be unfinished: whatever is missing or unusable stays blank. */
export function readDraft(draft: unknown): Project {
  const given = (draft ?? {}) as Record<string, unknown>;
  const usable = Object.entries(fields)
    .filter(([name, valid]) => valid(given[name]))
    .map(([name]) => [name, given[name]]);
  return toProject({
    slug: "draft",
    title: "",
    summary: "",
    article: "",
    cover: "",
    github: "",
    website: "",
    categories: [],
    technologies: [],
    featured: false,
    startDate: null,
    endDate: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...Object.fromEntries(usable),
  });
}

type Lang = "en" | "ar";
export const textIn = (lang: Lang) =>
  ({ lang, dir: lang === "ar" ? "rtl" : "ltr" }) as const;

/** The words a page shows. Whatever has no Arabic yet stays in English. */
export function inLanguage(p: Project, ar: boolean) {
  const title = ar ? p.title_ar : null;
  const summary = ar ? p.short_description_ar : null;
  const article = ar ? p.long_description_ar : null;
  return {
    ...p,
    title: title ?? p.title,
    titleLang: (title ? "ar" : "en") as Lang,
    short_description: summary ?? p.short_description,
    summaryLang: (summary ? "ar" : "en") as Lang,
    long_description: article ?? p.long_description,
    articleLang: (article ? "ar" : "en") as Lang,
  };
}
export type LocalProject = ReturnType<typeof inLanguage>;

/** Newest work first; work without an end date comes last. */
const byEnd = (a: Project, b: Project) =>
  (b.end_date ?? "").localeCompare(a.end_date ?? "");

export interface Snapshot {
  /** When the list last changed. A later time sorts after an earlier one. */
  version: string;
  projects: Project[];
}

// Anything unexpected throws, and so does an empty list. The site then keeps
// its last good pages instead of publishing broken or missing ones.
export function readAnswer(answer: unknown): Snapshot {
  const { version, cases } = (answer ?? {}) as Record<string, unknown>;
  if (
    !time(version) ||
    !Array.isArray(cases) ||
    !cases.length ||
    !cases.every(isCase)
  )
    throw new Error("Unexpected case study list from the dashboard");
  // The editor accepts partial drafts. A published response must contain
  // one complete English article per slug or we retain the last good snapshot.
  if (cases.some(c => !c.article.trim()) || new Set(cases.map(c => c.slug)).size !== cases.length)
    throw new Error("Incomplete or duplicate published case study");
  const projects = cases.map(toProject);
  return { version: version as string, projects: projects.sort(byEnd) };
}

/** An answer that was slow to arrive must not undo a newer one. */
export const newest = <T extends { version: string }>(
  known: T | undefined,
  read: T,
) => (known && known.version > read.version ? known : read);
