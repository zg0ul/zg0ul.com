import type { Metadata } from "next";

export const SITE_NAME = "Mohammad Zgoul";

// A page that sets its own openGraph/twitter replaces the root layout's objects
// (Next does not deep-merge them), so the shared fields are repeated here. The
// image comes from the route's opengraph-image.tsx unless `images` is passed.
// Every indexable page sets its own canonical: the root layout deliberately has
// none, because `alternates` is inherited and a root canonical would mark every
// page as a duplicate of the home page.
export function pageMeta(
  title: string,
  description: string,
  path: string,
  images?: string[],
): Metadata {
  const full = `${title} · ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title: full,
      description,
      ...(images && { images }),
    },
    twitter: {
      card: "summary_large_image",
      creator: "@zg0ul",
      title: full,
      description,
      ...(images && { images }),
    },
  };
}
