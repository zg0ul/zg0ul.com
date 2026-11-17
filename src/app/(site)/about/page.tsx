import type { Metadata } from "next";
import Image from "next/image";
import LetterRise from "@/components/site/LetterRise";
import SectionHead from "@/components/site/SectionHead";
import CtaBand from "@/components/site/CtaBand";
import {
  awards,
  community,
  education,
  principles,
  skills,
} from "@/content/profile";
import portrait from "../../../../public/assets/images/portrait.jpeg";

export const metadata: Metadata = {
  title: "About",
  description:
    "Mechatronics engineer by degree, software engineer by trade. Experience, awards, education and the tools Mohammad Zgoul works with.",
};

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function AboutPage() {
  return (
    <>
      <section
        aria-labelledby="ab-title"
        className="relative pt-14 pb-20 md:pb-30"
      >
        <div
          className="halo -top-[200px] -right-20 size-[760px]"
          aria-hidden="true"
        />
        <div className="wrap relative grid items-center gap-16 lg:grid-cols-[1.35fr_1fr] lg:gap-18">
          <div>
            <p className="kicker hero-in mb-5" style={d(0.1)}>
              About
            </p>
            <LetterRise
              as="h1"
              id="ab-title"
              hero
              lines={["Mechatronics", "by degree,", "software", "by trade."]}
              accentLines={[2, 3]}
              step={0.03}
              start={0.1}
              className="font-display text-[clamp(52px,7.5vw,104px)] leading-[0.9] font-[750] tracking-[-0.055em]"
            />
            <div
              className="hero-in text-dim mt-10 flex max-w-[600px] flex-col gap-4.5 text-lg leading-relaxed"
              style={d(1.1)}
            >
              <p>
                I studied mechatronics at the Hashemite University, which meant
                a bit of everything: mechanics, circuits, control and code. I
                taught myself programming along the way and it stuck.
              </p>
              <p>
                Since then I&apos;ve been the only mobile developer on a fintech
                app, trained vision models on aerial imagery, and built tools
                that turn plain questions into spatial queries. Today I work
                across the stack of a multi-tenant e-commerce platform at{" "}
                <span className="text-foreground">Goldentik</span>.
              </p>
              <p>
                Outside work I tinker with self-hosting, automation, and
                whatever side project is currently winning.
              </p>
            </div>
          </div>
          <div
            className="hero-in relative mx-auto h-[460px] w-full max-w-[420px] sm:h-[640px]"
            style={d(0.5)}
          >
            <div className="portrait border-line-strong absolute inset-0 overflow-hidden rounded-[32px] border shadow-[0_50px_90px_-40px_rgb(0_0_0/0.95)]">
              <div data-par="0.1" className="absolute inset-0 scale-[1.12]">
                <Image
                  src={portrait}
                  alt="Portrait of Mohammad Zgoul"
                  fill
                  priority
                  sizes="420px"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
            </div>
            <span className="chip bob bottom-20 -left-4 sm:-left-10">
              <span className="ping" aria-hidden="true" />
              Amman, Jordan
            </span>
            <span className="chip bob top-15 -right-3 [animation-delay:-2.5s] sm:-right-6">
              <span className="text-neon font-mono">{education.gpa}</span>GPA,
              top of class
            </span>
          </div>
        </div>
      </section>

      <section aria-labelledby="hw-title" className="pb-24 md:pb-36">
        <div className="wrap">
          <SectionHead
            num="01"
            label="How I work"
            title="Three habits."
            id="hw-title"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {principles.map((pr, i) => (
              <div
                key={pr.title}
                className="bcard rv up flex flex-col justify-between md:min-h-[300px]"
                style={d(i * 0.1)}
              >
                <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
                <div>
                  <h3 className="font-display mb-3 text-4xl leading-none font-bold tracking-[-0.04em]">
                    {pr.title}
                  </h3>
                  <p className="text-dim text-base leading-normal">{pr.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="awards"
        aria-labelledby="aw-title"
        className="scroll-mt-24 pb-24"
      >
        <div className="wrap">
          <SectionHead
            num="02"
            label="Awards"
            title="On the podium."
            id="aw-title"
          />
          <ol className="border-line border-b">
            {awards.map((a, i) => (
              <li
                key={a.title}
                className="rv border-line grid items-center gap-12 border-t py-16 lg:grid-cols-2 lg:gap-18"
              >
                <div
                  className={`up ${i % 2 ? "lg:order-2" : ""}`}
                  style={d(0.15)}
                >
                  <p
                    aria-hidden="true"
                    className="font-display text-neon text-[clamp(96px,12vw,140px)] leading-[0.8] font-extrabold tracking-[-0.07em]"
                  >
                    <span className="w">
                      {[...a.place].map((c, j) => (
                        <span
                          key={j}
                          className="ch"
                          style={{ animationDelay: `${0.15 + j * 0.06}s` }}
                        >
                          {c}
                        </span>
                      ))}
                    </span>
                  </p>
                  <h3 className="font-display mt-4.5 mb-2 text-[clamp(30px,3.2vw,40px)] leading-none font-bold tracking-[-0.04em]">
                    <span className="sr-only">{a.place} place, </span>
                    {a.title}
                  </h3>
                  <p className="text-faint mb-4.5 font-mono text-[13px]">
                    {a.where}
                  </p>
                  <p className="text-dim max-w-[480px] text-[17px] leading-relaxed">
                    {a.description}
                  </p>
                </div>
                <div className="relative">
                  <div className="media clip aspect-[4/3]">
                    <div className="zoom">
                      <div className="inner">
                        <Image
                          src={a.image.src}
                          alt={a.image.alt}
                          fill
                          sizes="(min-width: 1024px) 600px, 100vw"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                  {a.inset && (
                    <div
                      className="media clip absolute -right-3 -bottom-10 hidden h-[180px] w-[42%] rounded-[18px] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.9)] sm:block lg:-right-7"
                      style={d(0.35)}
                    >
                      <div className="zoom">
                        <div className="inner">
                          <Image
                            src={a.inset.src}
                            alt=""
                            fill
                            sizes="260px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="ed-title" className="pt-10 pb-24 md:pb-36">
        <div className="wrap grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="bcard rv up md:p-10">
            <p className="kicker mb-5">03 — Education</p>
            <h2
              id="ed-title"
              className="font-display mb-1.5 text-[clamp(32px,3.5vw,44px)] leading-none font-bold tracking-[-0.04em]"
            >
              {education.degree}
            </h2>
            <p className="text-faint mb-9 font-mono text-[13px]">
              {education.school} · {education.period}
            </p>
            <div className="mb-7 flex items-end gap-4.5">
              <p className="font-display text-neon text-[120px] leading-[0.8] font-extrabold tracking-[-0.06em]">
                <span className="sr-only">{`${education.gpa} out of 4`}</span>
                <span aria-hidden="true" className="w">
                  {[...education.gpa].map((c, j) => (
                    <span
                      key={j}
                      className="ch"
                      style={{ animationDelay: `${0.2 + j * 0.06}s` }}
                    >
                      {c}
                    </span>
                  ))}
                </span>
              </p>
              <p className="text-body mb-1.5 text-base">
                / 4<br />
                <span className="text-dim">{education.note}</span>
              </p>
            </div>
            <p className="text-dim text-base leading-relaxed">
              {education.summary}
            </p>
          </div>
          <div className="bcard rv up md:p-10" style={d(0.1)}>
            <p className="label mb-2">Community</p>
            <ol>
              {community.map((c) => (
                <li key={c.role} className="border-line border-t py-4.5">
                  <p className="text-faint mb-1.5 font-mono text-xs">
                    {c.period}
                  </p>
                  <p className="mb-1 text-[17px] font-medium">{c.role}</p>
                  <p className="text-dim text-[15px]">{c.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="sk-title" className="pb-24 md:pb-36">
        <div className="wrap">
          <SectionHead
            num="04"
            label="Toolbox"
            title="What I reach for."
            id="sk-title"
          />
          <ul className="border-line border-b">
            {skills.map((s, i) => (
              <li
                key={s.group}
                className="rv up border-line grid items-center gap-5 border-t py-6.5 md:grid-cols-[240px_1fr] md:gap-8"
                style={d(i * 0.06)}
              >
                <span className="font-display text-3xl font-semibold tracking-[-0.03em]">
                  {s.group}
                </span>
                <span className="flex flex-wrap gap-2">
                  {s.items.map((x) => (
                    <span key={x} className="tag h-10 px-4 text-sm">
                      {x}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
