import type { ComponentType } from "react";
import {
  Box,
  Brain,
  Cpu,
  Droplets,
  Gamepad2,
  Globe,
  Hexagon,
  PencilRuler,
  Server,
  Smartphone,
  Workflow,
  Zap,
} from "lucide-react";
import {
  SiAutodesk,
  SiConvex,
  SiDart,
  SiDrizzle,
  SiEspressif,
  SiExpo,
  SiFirebase,
  SiFlutter,
  SiGooglegemini,
  SiHono,
  SiModelcontextprotocol,
  SiNestjs,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiQt,
  SiReact,
  SiSqlite,
  SiSupabase,
  SiTailwindcss,
  SiTensorflow,
  SiTypescript,
} from "react-icons/si";

// One colour, so a list of logos stays quiet. Keys are the names shown on the
// page, lowercase. A name without an entry shows as text only.
const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  web: Globe,
  ويب: Globe,
  mobile: Smartphone,
  موبايل: Smartphone,
  game: Gamepad2,
  ألعاب: Gamepad2,
  ai: Brain,
  "ذكاء اصطناعي": Brain,
  hardware: Cpu,
  أجهزة: Cpu,
  devops: Server,

  "3d printing": Box,
  convex: SiConvex,
  dart: SiDart,
  drizzle: SiDrizzle,
  "esp32-cam": SiEspressif,
  expo: SiExpo,
  firebase: SiFirebase,
  flutter: SiFlutter,
  "fusion 360": SiAutodesk,
  gemini: SiGooglegemini,
  hive: Hexagon,
  hono: SiHono,
  "laser cutting": Zap,
  mcp: SiModelcontextprotocol,
  nestjs: SiNestjs,
  "next.js": SiNextdotjs,
  "node.js": SiNodedotjs,
  postgis: SiPostgresql,
  postgresql: SiPostgresql,
  prototyping: PencilRuler,
  pyqt5: SiQt,
  python: SiPython,
  react: SiReact,
  "react flow": Workflow,
  "react native": SiReact,
  riverpod: Droplets,
  sqlite: SiSqlite,
  supabase: SiSupabase,
  "tailwind css": SiTailwindcss,
  tensorflow: SiTensorflow,
  typescript: SiTypescript,
};

/** A category or technology with its icon. */
export function Name({ children }: { children: string }) {
  const Icon = ICONS[children.toLowerCase()];
  return (
    <span className="name">
      {Icon && <Icon className="name-i" aria-hidden="true" />}
      <bdi>{children}</bdi>
    </span>
  );
}

/** Names in a row, with an optional year after them. */
export default function Names({
  names,
  year,
}: {
  names: string[];
  year?: string;
}) {
  return (
    <span className="names">
      {names.map((n) => (
        <span key={n}>
          <Name>{n}</Name>{" "}
        </span>
      ))}
      {year && <span>{year}</span>}
    </span>
  );
}
