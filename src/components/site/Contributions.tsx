import { contact } from "@/content/profile";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

// Server-side, cached daily.
async function getContributions(): Promise<{
  total: number;
  days: Day[];
} | null> {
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
  "color-mix(in srgb, var(--color-foreground) 6%, transparent)",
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
  const weeks = Math.ceil((gh.days.length + pad) / 7);
  // phones show only the last 26 weeks, so the cells stay readable
  const old = (week: number) => (week < weeks - 26 ? "" : undefined);

  return (
    <div className="rv">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <p className="font-display text-[clamp(40px,6vw,64px)] leading-none font-bold tracking-[-0.035em]">
          {gh.total.toLocaleString("en-US")}{" "}
          <span className="text-body font-sans text-base font-normal tracking-normal">
            contributions in the past year
          </span>
        </p>
        <a
          className="btn btn-g btn-sm"
          href={contact.github}
          target="_blank"
          rel="noreferrer"
        >
          github.com/zg0ul ↗
        </a>
      </div>
      {/* the whole year fits the width (no scrolling), newest week on the right,
          on its own panel so the cells don't blend into the dither behind */}
      <div className="gh-panel">
        <div
          aria-hidden="true"
          className="gh-grid"
          style={
            {
              "--weeks": weeks,
            } as React.CSSProperties
          }
        >
          {Array.from({ length: pad }, (_, i) => (
            <span key={`p${i}`} data-old={old(0)} />
          ))}
          {gh.days.map((day, i) => (
            <span
              key={day.date}
              title={`${day.count} on ${day.date}`}
              className="cell"
              data-old={old(Math.floor((i + pad) / 7))}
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
