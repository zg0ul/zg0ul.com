import identity from "@/content/identity.json";
import { contact, education, skills } from "@/content/profile";
import { SITE } from "@/lib/og/meta";
import { inLanguage, type Project } from "@/lib/case-studies";
import { techName } from "@/lib/project-display";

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

export function projectGraph(project: Project, ar: boolean) {
  // Without an Arabic article the Arabic page points search engines to the
  // English one, so it describes that one.
  const own = ar && !!project.long_description_ar;
  const p = inLanguage(project, own);
  const base = SITE + (own ? "/ar" : "") + "/projects";
  const url = base + "/" + p.slug;
  return graph([
    {
      "@type": "CreativeWork",
      "@id": url + "#work",
      url,
      name: p.title,
      description: p.short_description,
      inLanguage: own ? "ar" : "en",
      ...((p.github_url || p.live_url) && {
        sameAs: [p.github_url, p.live_url].filter(Boolean),
      }),
      ...(p.featured_image && {
        image: new URL(p.featured_image, SITE).href,
      }),
      ...(p.start_date && { dateCreated: p.start_date }),
      ...(p.technologies?.length && {
        keywords: p.technologies.map(techName).join(", "),
      }),
      contributor: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    {
      "@type": "BreadcrumbList",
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
