import ToolDrum from "@/components/site/ToolDrum";
import { skills } from "@/content/profile";

// Software tools only (the hardware group stays on the About page).
const tools = skills.filter((g) => g.group !== "Hardware").flatMap((g) => g.items);

export default function Toolbox() {
  return (
    <section id="tools" aria-labelledby="tb-title" data-dither="0.3">
      <ToolDrum tools={tools}>
        <p className="kicker">04 — Toolbox</p>
        <h2 id="tb-title" className="drum-h">What I reach for</h2>
        <p className="drum-p">
          Next.js and NestJS on PostgreSQL in production, Flutter on mobile,
          OpenAI and n8n for the AI features. React Native for my own app.
        </p>
      </ToolDrum>
    </section>
  );
}
