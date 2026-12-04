import type { Metadata } from "next";

// A page that sets its own openGraph/twitter replaces the root layout's objects
// (Next does not deep-merge them), so the shared fields are repeated here. The
// image comes from the route's opengraph-image.tsx.
export function pageSocial(
  title: string,
  description: string,
  path: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  const full = `${title} · Mohammad Zgoul`;
  return {
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: "Mohammad Zgoul - Software Engineer",
      url: `https://zg0ul.com${path}`,
      title: full,
      description,
    },
    twitter: {
      card: "summary_large_image",
      creator: "@zg0ul",
      title: full,
      description,
    },
  };
}
