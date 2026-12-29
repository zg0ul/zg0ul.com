import ToolDrum from "@/components/site/ToolDrum";
import { skills } from "@/content/profile";

// Software tools only (the hardware group stays on the About page).
const tools = skills
  .filter((g) => g.group !== "Hardware")
  .flatMap((g) => g.items);

export default function Toolbox({ ar }: { ar: boolean }) {
  return (
    <section id="tools" aria-labelledby="tb-title" data-dither="0.3">
      <ToolDrum tools={tools}>
        <p className="kicker">04 — {ar ? "أدواتي" : "Toolbox"}</p>
        <h2 id="tb-title" className="drum-h">
          {ar ? "الأدوات التي أستخدمها" : "What I reach for"}
        </h2>
        <p className="drum-p">
          {ar
            ? "أستخدم Next.js وNestJS مع PostgreSQL للويب، وFlutter للموبايل، وGemini للبحث في الصور."
            : "I use Next.js and NestJS with PostgreSQL for web platforms, Flutter on mobile and Gemini for image search."}
        </p>
      </ToolDrum>
    </section>
  );
}
