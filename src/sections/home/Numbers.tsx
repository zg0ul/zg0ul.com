import SectionHead from "@/components/site/SectionHead";
import { awards, contact, education, stats } from "@/content/profile";

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

// Server-side, cached daily. Same source the old contribution graph used.
async function getContributions(): Promise<{
  total: number;
  days: Day[];
} | null> {
  try {
    const res = await fetch(
      "https://github-contributions-api.jogruber.de/v4/zg0ul?y=last",
      {
        next: { revalidate: 86400 },
      },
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

/** Big number that rises in letter by letter. */
function RiseNum({
  value,
  label,
  className,
  start = 0.3,
}: {
  value: string;
  label: string;
  className: string;
  start?: number;
}) {
  return (
    <p className={className}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="w">
        {[...value].map((ch, i) => (
          <span
            key={i}
            className="ch"
            style={{ animationDelay: `${start + i * 0.06}s` }}
          >
            {ch}
          </span>
        ))}
      </span>
    </p>
  );
}

const card = (d: number) => ({ "--d": `${d}s` }) as React.CSSProperties;
const big =
  "font-display text-[72px] leading-[0.9] font-[750] tracking-[-0.05em]";

export default async function Numbers() {
  const gh = await getContributions();
  // Pad the first week so columns line up with weekdays (Sunday first).
  const pad = gh?.days.length ? new Date(gh.days[0].date).getUTCDay() : 0;

  return (
    <section
      id="numbers"
      aria-labelledby="num-title"
      className="pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="03"
          label="By the numbers"
          title="The short version"
          id="num-title"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          <div className="bcard rv up sm:col-span-2 lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="label mb-2.5">GitHub · past year</p>
                <p className="font-display text-[44px] font-bold tracking-[-0.04em]">
                  {gh ? gh.total.toLocaleString("en-US") : "—"}{" "}
                  <span className="text-dim font-sans text-base font-normal tracking-normal">
                    contributions
                  </span>
                </p>
              </div>
              <a
                className="btn btn-g min-h-10 px-4 text-[13px]"
                href={contact.github}
              >
                github.com/zg0ul ↗
              </a>
            </div>
            {gh && (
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
                      className="cell rounded-[3px]"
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
            )}
          </div>

          <div
            className="bcard rv up flex flex-col justify-between sm:col-span-2 lg:col-span-4"
            style={card(0.08)}
          >
            <p className="label">Competitions</p>
            <RiseNum
              value="3×"
              label="3"
              className="font-display text-neon mt-3 text-[120px] leading-[0.85] font-[750] tracking-[-0.06em]"
              start={0.25}
            />
            <div>
              <p className="mt-2.5 mb-3 text-lg font-medium">podium finishes</p>
              <ul className="text-dim text-sm leading-[1.7]">
                {awards.map((a) => (
                  <li key={a.title}>
                    <span className="text-neon">{a.place}</span> · {a.short}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bcard rv up lg:col-span-3" style={card(0.12)}>
            <p className="label mb-10">Mechatronics</p>
            <RiseNum
              value={education.gpa}
              label={education.gpa}
              className={big}
            />
            <p className="text-dim mt-3.5 text-sm">GPA, highest in class</p>
          </div>

          <div className="bcard rv up lg:col-span-3" style={card(0.16)}>
            <p className="label mb-10">Goldentik</p>
            <RiseNum
              value={stats.goldentik.value}
              label={stats.goldentik.value}
              className={big}
              start={0.34}
            />
            <p className="text-dim mt-3.5 text-sm">{stats.goldentik.label}</p>
          </div>

          <div className="bcard rv up lg:col-span-3" style={card(0.2)}>
            <p className="label mb-10">Typing</p>
            <div className="flex items-baseline gap-1.5">
              <RiseNum
                value={stats.typing.value}
                label={`${stats.typing.value} words per minute`}
                className={big}
                start={0.38}
              />
              <span className="text-dim text-lg">{stats.typing.unit}</span>
            </div>
            <p className="text-dim mt-3.5 text-sm">{stats.typing.label}</p>
          </div>

          <div
            className="bcard rv up flex flex-col justify-between lg:col-span-3"
            style={card(0.24)}
          >
            <p className="label">Based in</p>
            <div className="relative my-2.5 h-[70px]" aria-hidden="true">
              <span className="absolute top-[40%] left-[40%]">
                <span className="ping block" />
              </span>
              <span className="absolute inset-0 bg-[radial-gradient(rgb(240_235_216/0.14)_1px,transparent_1.5px)] [mask-image:radial-gradient(closest-side,#000,transparent)] bg-[length:10px_10px]" />
            </div>
            <div>
              <p className="font-display text-3xl font-bold tracking-[-0.03em]">
                {contact.location}
              </p>
              <p className="text-dim mt-1.5 text-sm">UTC+3 · open to remote</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
