import type { Metadata } from "next";
import { Download } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import {
  awards,
  contact,
  education,
  experience,
  skills,
} from "@/content/profile";

export const metadata: Metadata = {
  title: "Résumé",
  description:
    "Résumé of Mohammad Zgoul, software engineer: experience, education, awards and skills.",
};

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-6.5 mb-3 border-b border-[#dcd8cb] pb-1.5 font-mono text-[11px] font-medium tracking-[0.12em] text-[#3d7a36] uppercase">
      {children}
    </h2>
  );
}

export default function ResumePage() {
  return (
    <>
      <section aria-labelledby="rs-title" className="relative pt-14 pb-18">
        <div
          className="halo -top-[420px] left-1/2 size-[760px] -translate-x-1/2"
          aria-hidden="true"
        />
        <div className="wrap relative flex flex-wrap items-end justify-between gap-10">
          <div>
            <p className="kicker hero-in mb-5" style={d(0.1)}>
              Résumé
            </p>
            <LetterRise
              as="h1"
              id="rs-title"
              hero
              lines="Résumé."
              step={0.05}
              start={0.1}
              className="font-display text-[clamp(76px,15vw,220px)] leading-[0.82] font-[750] tracking-[-0.06em]"
            />
          </div>
          <div className="hero-in flex flex-wrap gap-3 pb-3" style={d(0.6)}>
            <a className="btn btn-p" href={contact.resumePdf} download>
              Download PDF
              <Download
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </a>
            <a className="btn btn-g" href={contact.linkedin}>
              LinkedIn ↗
            </a>
          </div>
        </div>
      </section>

      <section
        aria-label="Résumé"
        className="pb-24 [perspective:1600px] md:pb-36"
      >
        <div className="wrap">
          <article className="paper-in mx-auto max-w-[880px] origin-top rounded-md bg-[#f6f4ec] px-6 pt-10 pb-12 text-[#15171c] shadow-[0_60px_120px_-40px_rgb(0_0_0/0.95),0_0_0_1px_rgb(240_235_216/0.08)] selection:bg-[#74c56b55] sm:px-16 sm:pt-14 sm:pb-16">
            <header className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-[#15171c] pb-4.5">
              <div>
                <p className="font-display text-[clamp(32px,5vw,44px)] leading-none font-[750] tracking-[-0.045em]">
                  Mohammad Zgoul
                </p>
                <p className="mt-2 text-[15px] text-[#3a3c42]">
                  Software Engineer · Mobile, Web &amp; AI
                </p>
              </div>
              <p className="font-mono text-[11.5px] leading-[1.7] text-[#3a3c42] sm:text-right">
                {contact.location}
                <br />
                {contact.email}
                <br />
                zg0ul.com · github.com/zg0ul
              </p>
            </header>

            <Heading>Summary</Heading>
            <p className="text-[13.5px] leading-relaxed text-[#3a3c42]">
              Mechatronics engineer turned software engineer. Ships React Native
              and Flutter apps end to end, with NestJS backends, and applies
              computer vision where it earns its keep.
            </p>

            <Heading>Experience</Heading>
            {experience.map((r) => (
              <div key={r.company} className="mb-4.5">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <p className="text-[15px] font-semibold">
                    {r.title} · <span className="font-medium">{r.company}</span>
                  </p>
                  <p className="font-mono text-[11.5px] whitespace-nowrap text-[#6b6a63]">
                    {r.period}
                  </p>
                </div>
                <ul className="mt-1.5 list-disc pl-4 text-[13px] leading-[1.55] text-[#3a3c42]">
                  {r.bullets.slice(0, 3).map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="grid gap-x-8 sm:grid-cols-2">
              <div>
                <Heading>Education</Heading>
                <p className="text-sm font-semibold">{education.degree}</p>
                <p className="mt-1 text-[13px] text-[#3a3c42]">
                  {education.school} · {education.period}
                  <br />
                  GPA {education.gpa} / 4, highest in class
                </p>
                <Heading>Awards</Heading>
                <ul className="text-[13px] leading-[1.75] text-[#3a3c42]">
                  {awards.map((a) => (
                    <li key={a.title}>
                      <b className="text-[#15171c]">{a.place}</b> {a.short}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Heading>Skills</Heading>
                <ul className="text-[13px] leading-[1.75] text-[#3a3c42]">
                  {skills.map((s) => (
                    <li key={s.group}>
                      <b className="text-[#15171c]">{s.group}</b>{" "}
                      {s.items.join(", ")}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </div>
      </section>

      <div className="dl-pill border-line flex items-center gap-5 rounded-full border bg-[rgb(14_16_21/0.85)] py-2 pr-2 pl-5.5 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)] backdrop-blur-[14px]">
        <span className="text-dim hidden font-mono text-xs sm:inline">
          Mohammad-Zgoul-Resume.pdf
        </span>
        <a
          className="btn btn-p min-h-10 px-4.5 text-[13px]"
          href={contact.resumePdf}
          download
        >
          Download
        </a>
      </div>
    </>
  );
}
