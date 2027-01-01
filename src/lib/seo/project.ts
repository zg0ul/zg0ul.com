export const SITE = "https://zg0ul.com";

export function languages(path: string, origin = SITE) {
  const suffix = path === "/" ? "" : path;
  const en = origin + suffix;
  return { en, ar: origin + "/ar" + suffix, "x-default": en };
}

// A dashboard summary can open with a short topic sentence. Never cut a
// sentence mid-word, split a framework name like Next.js or list the whole stack.
export function caseTitle(
  name: string,
  summary: string,
  stack: string[],
  ar = false,
) {
  const topic = summary
    .trim()
    .split(/(?<!\bvs|\be\.g|\bi\.e|\bDr|\bMr|\bMs)[.!?؟](?:\s|$)/iu, 1)[0]
    .trim();
  const useful =
    topic.length >= 12 &&
    topic.length <= 68 &&
    !topic.toLowerCase().startsWith(name.toLowerCase()) &&
    /\p{Script=Arabic}/u.test(topic) === ar;
  const detail = useful ? topic : stack.slice(0, 2).join(" & ");
  return detail ? name + " — " + detail : name;
}

type Entry = {
  slug: string;
  long_description_ar?: string | null;
  short_description_ar?: string | null;
  updated_at: string | null;
  created_at: string;
};

export function hasTranslation(
  p: Pick<Entry, "long_description_ar" | "short_description_ar">,
) {
  return Boolean(
    p.long_description_ar?.trim() && p.short_description_ar?.trim(),
  );
}

export function projectEntries(p: Entry) {
  const pair = languages("/projects/" + p.slug);
  const translated = hasTranslation(p);
  const date = p.updated_at ?? p.created_at;
  return (translated ? [pair.en, pair.ar] : [pair.en]).map((url) => ({
    url,
    ...(Date.parse(date) <= Date.now() && { lastModified: date }),
    ...(translated && { alternates: { languages: pair } }),
  }));
}

type Candidate = Pick<
  Entry,
  "slug" | "long_description_ar" | "short_description_ar"
> & {
  technologies: string[] | null;
  categories: string[] | null;
};

// Reuse the existing next-project card. Prefer a shared tool over a broad
// category and break ties in catalog order. Never suggest the current case.
export function relatedProject<T extends Candidate>(
  all: T[],
  current: T,
  ar = false,
) {
  const others = all.filter((p) => p.slug !== current.slug);
  const translated = ar ? others.filter(hasTranslation) : [];
  const pool = translated.length ? translated : others;
  const score = (p: T) =>
    2 *
      (p.technologies ?? []).filter((t) => current.technologies?.includes(t))
        .length +
    Number(p.categories?.some((c) => current.categories?.includes(c)) ?? false);
  return pool.toSorted((a, b) => score(b) - score(a))[0] ?? null;
}
