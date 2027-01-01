import identity from "@/content/identity.json";
import { pageMeta } from "./meta";

const copy = {
  "/": [
    [
      identity.en.role + " in Jordan (zg0ul)",
      "Mohammad Zgoul (محمد الزغول, zg0ul) is a full-stack software engineer in Jordan. He builds web platforms, mobile apps and AI tools, from the database to the screen.",
    ],
    [
      identity.ar.role + " في الأردن (zg0ul)",
      "محمد الزغول (Mohammad Zgoul، zg0ul) مهندس برمجيات في الأردن. يبني منصات ويب وتطبيقات موبايل وأدوات ذكاء اصطناعي، من قواعد البيانات إلى الواجهات.",
    ],
  ],
  "/about": [
    [
      "About me and my engineering work",
      "Meet Mohammad Zgoul, a software engineer based in Jordan. Read about his engineering approach, education and team projects.",
    ],
    [
      "نبذة عني",
      "تعرّف على محمد الزغول، مهندس برمجيات في الأردن، وطريقته في العمل ودراسته ومشاريعه الجماعية.",
    ],
  ],
  "/projects": [
    [
      "Software and hardware case studies",
      "Mobile apps, web platforms, AI tools and hardware by Mohammad Zgoul, with working examples and source code.",
    ],
    [
      "مشاريعي في البرمجة والأجهزة",
      "تصفّح تطبيقات الموبايل ومنصات الويب وأدوات الذكاء الاصطناعي التي طوّرها محمد الزغول مع أمثلة وشيفرة متاحة.",
    ],
  ],
  "/links": [
    [
      "Apps, games and profiles",
      "Download my apps and games, browse my projects and get in touch.",
    ],
    [
      "تطبيقاتي وألعابي وحساباتي",
      "حمّل تطبيقاتي وألعابي، وتصفّح مشاريعي وتعرّف على طرق التواصل معي.",
    ],
  ],
  "/resume": [
    [
      "Software engineering résumé",
      "Read about my experience, skills, projects and education or download my English résumé.",
    ],
    [
      "السيرة الذاتية وخبرتي في البرمجة",
      "تصفّح خبرتي المهنية ومهاراتي ومشاريعي ودراستي، وحمّل نسخة إنجليزية من سيرتي الذاتية.",
    ],
  ],
};
export function staticMeta(path: keyof typeof copy, ar: boolean) {
  const [title, description] = copy[path][ar ? 1 : 0];
  return pageMeta(title, description, path, ar);
}
