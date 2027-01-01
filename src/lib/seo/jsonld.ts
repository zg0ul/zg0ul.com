import identity from "@/content/identity.json";
import { contact, education, skills } from "@/content/profile";
import { SITE } from "@/lib/og/meta";
import { inLanguage, type Project } from "@/lib/case-studies";
import { hasTranslation } from "@/lib/seo/project";
import { projectGroups, techName } from "@/lib/project-display";

const PERSON_ID = SITE + "/#person";
const WEBSITE_ID = SITE + "/#website";
const graph = (nodes: object[]) => ({
  "@context": "https://schema.org",
  "@graph": nodes,
});

export function siteGraph(ar: boolean) {
  const language = ar ? "ar" : "en";
  const locale = identity[language];
  const person = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: locale.name,
    alternateName: [ar ? identity.name : identity.arabicName, identity.handle],
    url: SITE,
    description: locale.intro,
    image: SITE + "/assets/images/portrait.jpeg",
    email: "mailto:" + contact.email,
    sameAs: contact.profiles,
    jobTitle: locale.experience[0].title,
    worksFor: { "@type": "Organization", name: locale.experience[0].company },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: ar ? "الجامعة الهاشمية" : education.school,
    },
    address: { "@type": "PostalAddress", addressCountry: identity.country },
    knowsAbout: skills.flatMap((group) => group.items),
  };
  return graph([
    person,
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: identity.name,
      alternateName: [identity.arabicName, identity.handle],
      url: SITE,
      inLanguage: ["en", "ar"],
      publisher: { "@id": PERSON_ID },
    },
  ]);
}

export function profilePageGraph(ar: boolean) {
  const url = SITE + (ar ? "/ar" : "") + "/about";
  return graph([
    {
      "@type": "ProfilePage",
      "@id": url + "#page",
      url,
      inLanguage: ar ? "ar" : "en",
      name: ar ? "نبذة عن محمد الزغول" : "About Mohammad Zgoul",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
    },
  ]);
}

export function collectionGraph(ar: boolean) {
  const url = SITE + (ar ? "/ar" : "") + "/projects";
  return graph([
    {
      "@type": "CollectionPage",
      "@id": url + "#page",
      url,
      name: ar ? "مشاريعي" : "Projects",
      inLanguage: ar ? "ar" : "en",
      isPartOf: { "@id": WEBSITE_ID },
      author: { "@id": PERSON_ID },
    },
  ]);
}

export function projectGraph(project: Project, ar: boolean) {
  // Without an Arabic article the Arabic page points search engines to the
  // English one, so it describes that one.
  const own = ar && hasTranslation(project);
  const p = inLanguage(project, own);
  const base = SITE + (own ? "/ar" : "") + "/projects";
  const url = base + "/" + p.slug;
  const groups = projectGroups(project);
  const language = own ? "ar" : "en";
  const work = SITE + "/projects/" + p.slug + "#work";
  const image = p.featured_image
    ? new URL(p.featured_image, SITE).href
    : undefined;
  const person = { "@id": PERSON_ID };
  return graph([
    {
      "@type": "WebPage",
      "@id": url + "#page",
      url,
      name: p.title,
      inLanguage: language,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": url + "#article" },
      breadcrumb: { "@id": url + "#breadcrumbs" },
    },
    {
      "@type": "TechArticle",
      "@id": url + "#article",
      url,
      headline: p.title,
      description: p.short_description,
      inLanguage: language,
      image,
      author: person,
      mainEntityOfPage: { "@id": url + "#page" },
      about: { "@id": work },
    },
    {
      // A single underlying project, even when there are two articles.
      // The writer contributed to team projects too. Authorship belongs to the article.
      "@type": groups.includes("Hardware")
        ? "CreativeWork"
        : groups.includes("Game")
          ? "VideoGame"
          : groups.includes("Mobile")
            ? "MobileApplication"
            : groups.includes("Web")
              ? "SoftwareApplication"
              : "CreativeWork",
      "@id": work,
      url: SITE + "/projects/" + p.slug,
      name: project.title,
      description: p.short_description,
      image,
      ...(p.live_url && { sameAs: p.live_url }),
      ...(p.start_date && { dateCreated: p.start_date }),
      ...(p.technologies?.length && {
        keywords: p.technologies.map(techName).join(", "),
      }),
      contributor: person,
    },
    {
      "@type": "BreadcrumbList",
      "@id": url + "#breadcrumbs",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: own ? "المشاريع" : "Projects",
          item: base,
        },
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    },
  ]);
}
