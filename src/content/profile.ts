// Static profile content for Home and About. Résumé content lives in resume.json.

/** Public profiles: the buttons on /links and the structured data (sameAs). */
export const socials = [
  { label: "GitHub", url: "https://github.com/zg0ul" },
  { label: "LinkedIn", url: "https://www.linkedin.com/in/zg0ul" },
  { label: "X", url: "https://x.com/zg0ul" },
  { label: "YouTube", url: "https://www.youtube.com/@zg0ul" },
  { label: "Instagram", url: "https://www.instagram.com/zg0ul" },
] as const;

export const contact = {
  email: "mohammad@zg0ul.com",
  github: "https://github.com/zg0ul",
  linkedin: "https://linkedin.com/in/zg0ul",
  profiles: socials.map((s) => s.url),
  location: "Jordan",
};

export interface Role {
  title: string;
  company: string;
  period: string;
  detail: string;
  stack: string[];
}

export const roleAnchor = (company: string) =>
  "xp-" + company.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const education = {
  degree: "B.Sc. Mechatronics Engineering",
  school: "The Hashemite University",
  period: "2020 – 2025",
};

export const principlesAr = [
  {
    title: "أهتمّ بالتفاصيل",
    body: "أراجع ترتيب العناصر على الشاشة ومنطق البرنامج حتى تتّضح طريقة استخدامه.",
  },
  {
    title: "أفكّر في النظام ككلّ",
    body: "أبني مكوّنات يمكن استخدامها في أكثر من مكان، فتسهل إضافة ميزة جديدة.",
  },
  {
    title: "أواصل طرح الأسئلة",
    body: "أبحث عن سبب المشكلة وأجرّب حلولًا مختلفة حتى أجد أبسطها.",
  },
];

export const principles = [
  {
    title: "Sweat the details",
    body: "From layout to logic, I keep refining until it feels balanced, clean and intentional.",
  },
  {
    title: "Think in systems",
    body: "Design systems, clean architecture, reusable pieces. Build the foundation once and features get faster.",
  },
  {
    title: "Stay curious",
    body: "Ask why, explore how, and iterate until a hard problem looks simple.",
  },
];

export const skills = [
  {
    group: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind"],
  },
  {
    group: "Backend",
    items: [
      "NestJS",
      "Fastify",
      "PostgreSQL",
      "Redis",
      "Drizzle",
      "Zod",
      "PostGIS",
    ],
  },
  {
    group: "Mobile",
    // React Native/Expo: personal projects, not professional production work
    items: ["Flutter", "Dart", "Riverpod", "Firebase", "React Native", "Expo"],
  },
  {
    group: "AI",
    items: [
      "OpenAI",
      "LLM tool calling",
      "Gemini",
      "Python",
      "YOLO",
      "OpenCV",
      "PyTorch",
    ],
  },
  {
    group: "Infra",
    items: ["Docker", "GitHub Actions", "Coolify", "n8n", "Supabase"],
  },
  {
    group: "Hardware",
    items: [
      "Arduino",
      "ESP32",
      "PIC assembly",
      "MATLAB/Simulink",
      "Fusion 360",
      "Node-RED",
    ],
  },
];
