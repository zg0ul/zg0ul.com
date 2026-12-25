// Single source for the public site's static content (Home, About, Résumé).
// Projects come from Supabase; everything else lives here.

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
  resumePdf: "/assets/pdf/zg0ul_Resume_Full.pdf",
  location: "Amman, Jordan",
};

export interface Role {
  title: string;
  company: string;
  meta?: string;
  period: string;
  short: string;
  bullets: string[];
  stack: string[];
  /** Short facts for the home work list's preview card (roles without a case page). */
  highlights?: string[];
}

/** Anchor id of a role's row in the experience list (e.g. "/#xp-goldentik" opens it). */
export const roleAnchor = (company: string) =>
  "xp-" + company.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const experience: Role[] = [
  {
    title: "Full-Stack Engineer",
    company: "Goldentik",
    meta: "E-commerce SaaS",
    period: "May 2026 — Now",
    short:
      "Full stack on a multi-tenant e-commerce platform: seller panel, storefronts, admin and the NestJS services behind them.",
    bullets: [
      "Shipped 227 merged feature PRs across 13 services in 6 months, on Next.js 16 / React / TypeScript frontends and NestJS / PostgreSQL backends.",
      "Built a deals and promotions engine end to end: shared models, seller and admin management, cart pricing with coupon exclusivity and usage limits, and five storefront templates, backed by integration tests.",
      "Delivered a new Services store vertical (bookings, verified reviews, services storefronts) in one coordinated release across 9 repositories; pages render from JSON validated against a shared schema contract.",
      "Built seller onboarding and Store Setup: instant store creation from a template, a test mode on real data, a publish gate, and a live preview of the owner's store secured by short-lived signed tokens.",
      "Did a large share of the seller panel rebuild to Figma parity, and hardened multi-tenant authorization and account flows.",
      "Main author of the frontend team's engineering rules, PR template and review standard; added ~290 automated test files and reviewed 163 PRs from 5 engineers across 13 repos.",
    ],
    stack: ["Next.js", "React", "TypeScript", "NestJS", "PostgreSQL", "Vitest"],
    highlights: [
      "227 feature PRs merged across 13 services in 6 months",
      "Next.js 16 / React frontends, NestJS / PostgreSQL backends",
      "~290 automated test files added",
    ],
  },
  {
    title: "Software Engineer",
    company: "Maluk",
    meta: "Fintech",
    period: "May 2025 — May 2026",
    short:
      "Sole mobile developer. Rebuilt the Flutter app, shipped its AI financial coach end to end, and wrote ~28% of the NestJS backend.",
    bullets: [
      "Sole mobile developer; rebuilt the entire Flutter app from scratch with Riverpod 3 code generation and Clean Architecture, and production moved to the rebuild.",
      "Delivered 54+ screens across 18 feature modules on a custom design system (~122K lines of Dart).",
      "Shipped the in-app AI financial coach end to end: the chat UI with suggested actions and in-chat deep links, the NestJS tool endpoints an n8n LangChain agent calls back into, and chatbot analytics in the admin panel.",
      "Fine-tuned OpenAI models on a bilingual (Arabic/English) tool-use dataset I built (four iterations, up to 248 conversations), comparing cheaper fine-tuned models against larger base models on accuracy and cost.",
      "Wrote ~28% of the NestJS backend, including 169 REST endpoints for core fintech operations, Bull/Redis queues for email and push, and Apple in-app purchase validation with idempotent replay protection.",
      "Integrated subscriptions in Flutter (StoreKit 2, pending states, paywall) and built the React/Refine admin panel for internal operations.",
      "Shipped a bilingual right-to-left UI, push notifications and multi-account budgeting to 260+ active users.",
    ],
    stack: ["Flutter", "Dart", "Riverpod", "NestJS", "Redis", "OpenAI", "n8n"],
    highlights: [
      "Sole mobile developer; rebuilt the Flutter app",
      "Shipped the AI financial coach, down to fine-tuning",
      "169 REST endpoints in the NestJS backend",
    ],
  },
  {
    title: "AI Engineer Intern",
    company: "SAGER",
    period: "Feb — May 2025",
    short:
      "YOLOv9 plate recognition, CNNs from scratch, and two full-stack geospatial AI tools.",
    bullets: [
      "Built motion detection and UAE license plate recognition with YOLOv9 and custom post-processing.",
      "Wrote CNN models and image processing functions from scratch, without external libraries.",
      "Built two full-stack AI tools: Searchable Images (AI image tagging and search) and Searchable Maps (plain-language geospatial queries).",
      "Processed geospatial data with Python (rasterio), QGIS and PostgreSQL/PostGIS.",
    ],
    stack: ["Python", "YOLOv9", "QGIS", "PostGIS", "Next.js", "Gemini"],
  },
  {
    title: "Fabrication Engineer Intern",
    company: "Orange Jordan",
    period: "Jul — Nov 2022",
    short:
      "Designed and built the SARAB reading glasses: Fusion 360, 3D printing, laser cutting.",
    bullets: [
      "Tech for Good team project: glasses that help blind people read by turning printed text into audio.",
      "Led the Fusion 360 design of the glasses, built for a comfortable reading experience.",
      "Learned 3D modelling, 3D printing and laser cutting on the job.",
    ],
    stack: ["Fusion 360", "3D printing", "Laser cutting"],
  },
];

export interface Award {
  place: "1st" | "2nd" | "3rd";
  title: string;
  where: string;
  short: string;
  description: string;
  image: { src: string; width: number; height: number; alt: string };
  inset?: { src: string; width: number; height: number };
}

export const awards: Award[] = [
  {
    place: "2nd",
    title: "IEEE R8 Entrepreneurship competition",
    where: "GITEX Global, Dubai · Oct 2023",
    short: "IEEE R8 Entrepreneurship, GITEX 2023",
    description:
      "SimTrAI, an AI virtual fitting room that helps shoppers pick the right size across brands. We won 1st place in the Jordan round, which qualified us for the Region 8 finals at GITEX Dubai, where we placed 2nd against teams from across Europe, the Middle East and Africa.",
    image: {
      src: "/assets/images/awards/GITEX2.jpg",
      width: 4032,
      height: 3024,
      alt: "Team on stage at GITEX holding the second place cheque",
    },
    inset: {
      src: "/assets/images/awards/GITEX1.jpg",
      width: 4032,
      height: 3024,
    },
  },
  {
    place: "1st",
    title: "FVTU Python competition",
    where: "IEEE BAU Women in Engineering · Mar 2023",
    short: "FVTU Python, 2023",
    description:
      "Built a Python GUI app that converts between ASCII and English, at From Venus To Universe, IEEE BAU WIE's technology conference.",
    image: {
      src: "/assets/images/awards/FVTU.jpg",
      width: 4714,
      height: 4155,
      alt: "Receiving the FVTU first place certificate",
    },
  },
  {
    place: "1st",
    title: "Orange Summer Challenge",
    where: "Orange Jordan · 2022",
    short: "Orange Summer Challenge, 2022",
    description:
      "SARAB: smart AI glasses that read printed text aloud for people with visual impairments. Designed in Fusion 360, built with 3D printing and laser cutting.",
    image: {
      src: "/assets/images/awards/orange2.jpg",
      width: 4032,
      height: 2268,
      alt: "Selfie at the SARAB booth with the glasses prototypes",
    },
    inset: {
      src: "/assets/images/awards/orange1.jpg",
      width: 1600,
      height: 747,
    },
  },
];

export const education = {
  degree: "B.Sc. Mechatronics Engineering",
  school: "The Hashemite University",
  period: "2020 — 2025",
  gpa: "3.58",
  note: "Highest GPA in class",
  summary:
    "Mechanical, electrical and software engineering, specialising in autonomous systems. Capstone: the crack-detecting Wall-Crawler robot.",
};

export const community = [
  {
    period: "2023 — 2024",
    role: "Tech Support, GDG HU Campus",
    detail: "Ran an online Flutter workshop for 30+ students.",
  },
  {
    period: "2022 — 2023",
    role: "Event Coordinator, IEEE RAS HU",
    detail:
      "Co-organized Robotics Week for 200+ students; taught a Fusion 360 workshop.",
  },
  {
    period: "2022",
    role: "Content Developer, EICoM",
    detail:
      "Study materials used by 100+ students; ran Arduino and mechatronics booths.",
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
    items: ["NestJS", "Fastify", "PostgreSQL", "Redis", "Drizzle", "Zod", "PostGIS"],
  },
  {
    group: "Mobile",
    // React Native/Expo: own project (Fanak), not professional production work
    items: ["Flutter", "Dart", "Riverpod", "Firebase", "React Native", "Expo"],
  },
  {
    group: "AI",
    items: ["OpenAI", "LLM tool calling", "Gemini", "Python", "YOLO", "OpenCV", "PyTorch"],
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

/** Home "In numbers" row. Every figure comes from the experience and awards above. */
export const numbers = [
  { value: 227, label: "feature PRs merged in six months", source: "Goldentik" },
  { value: 169, label: "REST endpoints for core fintech operations", source: "Maluk" },
  { value: 54, suffix: "+", label: "screens shipped in the Flutter rebuild", source: "Maluk" },
  { value: 3, suffix: "×", label: "first places, including the IEEE R8 Jordan round before 2nd at the GITEX finals", source: "Awards" },
];

/** Home "hello" section. Plain facts; the owner rewrites this in their own voice. */
export const intro = {
  title: "I work across the whole stack.",
  body: "Database, API, screen and release, usually end to end. Right now that's a multi-tenant commerce platform at Goldentik. Before that I was Maluk's only mobile developer: I rebuilt their app and shipped its AI coach, down to fine-tuning the model. On my own time I'm building Fanak, a personal finance app, from the Postgres schema to the iOS App Intent.",
};
