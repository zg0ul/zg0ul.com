// A project slug occupies exactly one URL segment, including in the XML feed.
export function validProjectSlug(slug: unknown): slug is string {
  return (
    typeof slug === "string" &&
    /^[A-Za-z0-9_][A-Za-z0-9_-]*$/.test(slug) &&
    !/^opengraph-image(?:-|$)/i.test(slug)
  );
}

export const hasProjectText = (text: unknown): text is string =>
  typeof text === "string" && text.trim().length > 0;
