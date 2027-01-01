import type { Metadata } from "next";
import identity from "@/content/identity.json";
import { SITE, languages } from "@/lib/seo/project";
export { SITE, languages };

// Only the future phase has a room in the interactive city for each Classic
// page. Until then Classic offers one optional link to that site's home.
export const cityRooms = process.env.PORTFOLIO_PHASE === "future";
export const city = !cityRooms
  ? "https://new.zg0ul.com"
  : process.env.M02_LOCAL === "1"
    ? "http://127.0.0.1:4631"
    : SITE;

export function pageMeta(
  title: string,
  description: string,
  path: string,
  ar: boolean,
  images?: string[],
  paired = true,
): Metadata {
  const name = ar ? identity.arabicName : identity.name;
  const full = path === "/" ? name + " · " + title : title + " · " + name;
  const lang = languages(path);
  // unpaired: the Arabic page repeats English text, so it points to the English one
  const canonical = ar && paired ? lang.ar : lang.en;
  const preview =
    images ||
    (ar
      ? ["/assets/images/portrait.jpeg"]
      : path === "/" || path.startsWith("/projects/")
        ? ["/opengraph-image"]
        : undefined);
  const social = {
    title: full,
    description,
    ...(preview && { images: preview.map((url) => ({ url, alt: full })) }),
  };
  return {
    title: full,
    description,
    alternates: { canonical, ...(paired && { languages: lang }) },
    openGraph: {
      ...social,
      type: path.startsWith("/projects/") ? "article" : "website",
      locale: ar ? "ar_JO" : "en_US",
      siteName: name,
      url: canonical,
    },
    twitter: { ...social, card: "summary_large_image" },
  };
}
