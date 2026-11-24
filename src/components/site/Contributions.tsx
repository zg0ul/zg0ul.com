import { contact } from "@/content/profile";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

// Server-side, cached daily.
async function getContributions(): Promise<{ total: number; days: Day[] } | null> {
  try {
    const res = await fetch(
      "https://github-contributions-api.jogruber.de/v4/zg0ul?y=last",
      { next: { revalidate: 86400 } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      total: Record<string, number>;
      contributions: Day[];
    };
    return { total: data.total.lastYear ?? 0, days: data.contributions };
  } catch {
    return null;
  }
}

const LEVEL_BG = [
  "rgb(240 235 216 / 0.05)",
  "color-mix(in srgb, var(--color-neon) 22%, transparent)",
  "color-mix(in srgb, var(--color-neon) 42%, transparent)",
  "color-mix(in srgb, var(--color-neon) 68%, transparent)",
  "var(--color-neon)",
];

/** A year of GitHub activity as a square pixel grid (it reads like the dither). */
export default async function Contributions() {
  const gh = await getContributions();
  if (!gh) return null;
  // Pad the first week so columns line up with weekdays (Sunday first).
  const pad = gh.days.length ? new Date(gh.days[0].date).getUTCDay() : 0;

  return (
    <div className="rv">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <p className="font-display text-[clamp(40px,6vw,64px)] leading-none font-bold tracking-[-0.045em]">
          {gh.total.toLocaleString("en-US")}{" "}
          <span className="text-body font-sans text-base font-normal tracking-normal">
            contributions in the past year
          </span>
        </p>
        <a className="btn btn-g btn-sm" href={contact.github} target="_blank" rel="noreferrer">
          github.com/zg0ul ↗
        </a>
      </div>
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div
          aria-hidden="true"
          className="grid [grid-auto-columns:11px] grid-flow-col grid-rows-[repeat(7,11px)] gap-[3px]"
        >
          {Array.from({ length: pad }, (_, i) => (
            <span key={`p${i}`} />
          ))}
          {gh.days.map((day, i) => (
            <span
              key={day.date}
              title={`${day.count} on ${day.date}`}
              className="cell"
              style={
                {
                  background: LEVEL_BG[day.level],
                  "--c": Math.floor((i + pad) / 7),
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
