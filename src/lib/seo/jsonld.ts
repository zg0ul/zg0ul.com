// Schema.org structured data, built only from src/content/profile.ts and project
// rows, so it can never claim more than the visible pages do. One Person node
// (https://zg0ul.com/#person) is the entity every other node points at.
import {
  awards,
  contact,
  education,
  experience,
  skills,
} from "@/content/profile";
import { techName, type Project } from "@/lib/projects";

const SITE = "https://zg0ul.com";
const PERSON_ID = `${SITE}/#person`;
const WEBSITE_ID = `${SITE}/#website`;

export const person = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Mohammad Zgoul",
  alternateName: "zg0ul",
  url: SITE,
  image: `${SITE}/assets/images/portrait.jpeg`,
  jobTitle: experience[0].title,
  worksFor: { "@type": "Organization", name: experience[0].company },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Amman",
    addressCountry: "JO",
  },
  email: `mailto:${contact.email}`,
  sameAs: contact.profiles,
  knowsAbout: skills
    .filter((s) => s.group !== "Hardware")
    .flatMap((s) => s.items),
  award: awards.map((a) => `${a.place} place, ${a.title} (${a.where})`),
};

const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE,
  name: "Mohammad Zgoul",
  alternateName: "zg0ul",
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
};

const graph = (nodes: object[]) => ({
  "@context": "https://schema.org",
  "@graph": nodes,
});

/** Every public page: the site and the person behind it. */
export const siteGraph = () => graph([website, person]);

/** /about: Google's ProfilePage, whose main entity is the person. */
export const profilePageGraph = () =>
  graph([
    {
      "@type": "ProfilePage",
      "@id": `${SITE}/about#page`,
      url: `${SITE}/about`,
      name: "About Mohammad Zgoul",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: person,
    },
  ]);

/** /projects/[slug]: the project as a creative work, plus its breadcrumb. */
export const projectGraph = (p: Project) => {
  const url = `${SITE}/projects/${p.slug}`;
  return graph([
    {
      "@type": "CreativeWork",
      "@id": `${url}#work`,
      url,
      name: p.title,
      description: p.short_description,
      ...(p.featured_image && { image: p.featured_image }),
      ...(p.start_date && { dateCreated: p.start_date }),
      ...(p.github_url && { sameAs: p.github_url }),
      ...(p.technologies?.length && {
        keywords: p.technologies.map(techName).join(", "),
      }),
      author: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Projects",
          item: `${SITE}/projects`,
        },
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    },
  ]);
};
