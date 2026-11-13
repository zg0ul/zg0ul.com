// Single source for the public site's static content (Home, About, Résumé).
// Projects come from Supabase; everything else lives here.

export const contact = {
  email: "mohammad@zg0ul.com",
  github: "https://github.com/zg0ul",
  linkedin: "https://linkedin.com/in/zg0ul",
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
}

export const experience: Role[] = [
  {
    title: "Software Engineer",
    company: "Goldentik",
    period: "2026 — Now",
    short:
      "React Native (Expo) apps in TypeScript, with Expo Router, React Query and Reanimated.",
    bullets: [
      "React Native (Expo) apps in TypeScript with Expo Router, Zustand and React Query.",
      "Forms with TanStack Form and Zod; motion with Reanimated and Moti.",
    ],
    stack: ["React Native", "Expo", "TypeScript", "NestJS"],
  },
  {
    title: "Software Engineer",
    company: "Maluk",
    meta: "Fintech",
    period: "May 2025 — 2026",
    short:
      "Sole mobile developer. Rebuilt the Flutter app and production moved to it. Wrote ~28% of the NestJS backend.",
    bullets: [
      "Sole mobile developer. Rebuilt the Flutter app from scratch with Riverpod 3 and Clean Architecture; production moved to the rebuild.",
      "54+ screens across 15 feature modules, ~122K lines of Dart.",
      "~28% of the NestJS backend (169 endpoints) and the React admin panel.",
    ],
    stack: ["Flutter", "Dart", "Riverpod", "NestJS", "React", "Firebase"],
  },
  {
    title: "AI Engineer Intern",
    company: "SAGER",
    period: "Feb — May 2025",
    short:
      "YOLOv9 plate recognition, CNNs from scratch, and two full-stack geospatial AI tools.",
    bullets: [
      "YOLOv9 UAE plate recognition and motion detection with custom post-processing.",
      "Built Searchable Images and Searchable Maps, two full-stack AI tools.",
    ],
    stack: ["Python", "YOLOv9", "QGIS", "PostGIS", "Next.js", "Gemini"],
  },
  {
    title: "Data Science Intern",
    company: "SHAI for AI",
    period: "Mar — Jun 2023",
    short:
      "Churn prediction at 89% accuracy on 10,000+ records, plus automated preprocessing.",
    bullets: ["Churn prediction at 89% accuracy on 10,000+ records."],
    stack: ["Python", "Pandas", "scikit-learn"],
  },
  {
    title: "Fabrication Engineer Intern",
    company: "Orange Jordan",
    period: "Jul — Nov 2022",
    short:
      "Designed and built the SARAB reading glasses: Fusion 360, 3D printing, laser cutting.",
    bullets: [
      "Led the Fusion 360 design of the SARAB reading glasses; 3D printing and laser cutting.",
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
    title: "IEEE R8 pitching competition",
    where: "GITEX Global, Dubai · Oct 2023",
    short: "IEEE R8 pitching, GITEX 2023",
    description:
      "Pitched SimTrAI, an AI-driven solution, against teams from across Europe, the Middle East and Africa at the IEEE Region 8 Entrepreneurship pitching competition.",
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
    group: "Mobile",
    items: [
      "Flutter",
      "Dart",
      "Riverpod",
      "BLoC",
      "React Native",
      "Expo",
      "Firebase",
    ],
  },
  {
    group: "Web",
    items: ["Next.js", "React", "TypeScript", "Tailwind", "NestJS", "Supabase"],
  },
  {
    group: "AI & data",
    items: ["Python", "PyTorch", "TensorFlow", "YOLO", "OpenCV", "Gemini"],
  },
  {
    group: "Infra",
    items: ["Docker", "Coolify", "PostgreSQL", "PostGIS", "n8n", "Node-RED"],
  },
  {
    group: "Hardware",
    items: [
      "Arduino",
      "ESP32",
      "PIC assembly",
      "MATLAB/Simulink",
      "Fusion 360",
    ],
  },
];

export const marqueeRows = [
  [
    "Flutter",
    "Dart",
    "Riverpod",
    "React Native",
    "Expo",
    "React",
    "Next.js",
    "TypeScript",
    "NestJS",
    "Supabase",
    "PostgreSQL",
    "Firebase",
  ],
  [
    "Python",
    "TensorFlow",
    "OpenCV",
    "YOLO",
    "Gemini",
    "PostGIS",
    "ESP32",
    "Arduino",
    "Fusion 360",
    "3D printing",
    "Docker",
    "Git",
  ],
];

export const stats = {
  maluk: { value: "~260", label: "active users on my app" },
  typing: { value: "70", unit: "wpm", label: "94% accuracy" },
};
