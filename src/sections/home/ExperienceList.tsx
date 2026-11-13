import SectionHead from "@/components/site/SectionHead";
import { experience } from "@/content/profile";

export default function ExperienceList() {
  return (
    <section id="experience" aria-labelledby="xp-title" className="pt-10 pb-36">
      <div className="wrap">
        <SectionHead
          num="02"
          label="Experience"
          title="Where I've worked"
          id="xp-title"
        />
        <ol className="border-line border-b">
          {experience.map((r, i) => (
            <li
              key={r.company}
              className="xp rv up border-line grid gap-x-8 gap-y-2 border-t px-2 py-7 md:grid-cols-[180px_1fr_1.25fr] md:items-baseline md:px-6"
              style={{ "--d": `${i * 0.06}s` } as React.CSSProperties}
            >
              <span
                className={`font-mono text-sm ${i === 0 ? "text-neon" : "text-faint"}`}
              >
                {r.period}
              </span>
              <div>
                <p className="co font-display text-[clamp(24px,2.4vw,30px)] font-semibold tracking-[-0.03em]">
                  {r.company}
                </p>
                <p className="text-dim mt-1 text-[15px]">
                  {r.title}
                  {r.meta && ` · ${r.meta}`}
                </p>
              </div>
              <p className="text-body text-base leading-relaxed">{r.short}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
