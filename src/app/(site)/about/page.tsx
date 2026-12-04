import type { Metadata } from "next";
import { pageMeta } from "@/lib/og/meta";
import Image from "next/image";
import LetterRise from "@/components/site/LetterRise";
import ResolveHeading from "@/components/site/ResolveHeading";
import SectionHead from "@/components/site/SectionHead";
import CtaBand from "@/components/site/CtaBand";
import Tilt from "@/components/site/Tilt";
import Contributions from "@/components/site/Contributions";
import DitherReveal from "@/components/site/DitherReveal";
import JsonLd from "@/components/site/JsonLd";
import { profilePageGraph } from "@/lib/seo/jsonld";
import {
  awards,
  community,
  education,
  principles,
  skills,
} from "@/content/profile";
import portrait from "../../../../public/assets/images/portrait.jpeg";

const description =
  "Mohammad Zgoul (zg0ul), full-stack engineer in Amman, Jordan: web platforms, mobile apps and applied AI. Experience, awards, education and tools.";

export const metadata: Metadata = pageMeta("About", description, "/about");

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function AboutPage() {
  return (
    <>
      <JsonLd data={profilePageGraph()} />
      <section
        aria-labelledby="ab-title"
        data-dither="1"
        className="relative pt-14 pb-20 md:pb-30"
      >
        <div className="wrap relative grid items-center gap-16 lg:grid-cols-[1.35fr_1fr] lg:gap-18">
          <div>
            <p className="kicker hero-in mb-5" style={d(0.1)}>
              About
            </p>
            <ResolveHeading>
              <LetterRise
                as="h1"
                id="ab-title"
                hero
                lines={["From the", "database", "to the pixel."]}
                accentLines={[2]}
                step={0.03}
                start={0.1}
                className="font-display text-[clamp(52px,7.5vw,104px)] leading-[0.9] font-[750] tracking-[-0.04em]"
              />
            </ResolveHeading>
            <div
              className="hero-in text-dim mt-10 flex max-w-[600px] flex-col gap-4.5 text-lg leading-relaxed"
              style={d(1.1)}
            >
              <p>
                I&apos;m Mohammad Zgoul (zg0ul online), a full-stack engineer in
                Amman, Jordan. Since May 2026 I&apos;ve worked across the stack
                of a multi-tenant e-commerce platform at{" "}
                <span className="text-foreground">Goldentik</span>: Next.js and
                React in front, NestJS and PostgreSQL behind.
              </p>
              <p>
                Before that I spent a year as the only mobile developer at
                Maluk, a fintech app, and interned as an AI engineer at SAGER,
                where I trained vision models and built tools that turn plain
                questions into spatial queries.
              </p>
              <p>
                I taught myself programming during my B.Sc. in Mechatronics
                Engineering at the Hashemite University (2020–2025). Outside
                work I tinker with self-hosting, automation, and whatever side
                project is currently winning.
              </p>
            </div>
          </div>
          <div
            className="hero-in w-[min(72vw,320px)] sm:w-[400px] lg:mx-auto lg:w-full lg:max-w-[420px]"
            style={d(0.5)}
          >
            <Tilt>
              <div className="border-line-strong relative aspect-[4/5] overflow-hidden rounded-[28px] border shadow-[0_50px_90px_-40px_rgb(0_0_0/0.95)]">
                <Image
                  src={portrait}
                  alt="Portrait of Mohammad Zgoul"
                  fill
                  priority
                  sizes="(min-width: 1024px) 420px, 72vw"
                  placeholder="blur"
                  className="object-cover"
                />
                <span className="pcap">
                  <i aria-hidden="true" />
                  Amman, Jordan · UTC+3
                </span>
              </div>
            </Tilt>
          </div>
        </div>
      </section>

      <section aria-labelledby="hw-title" data-dither="0.2" className="pb-24 md:pb-36">
        <div className="wrap">
          <SectionHead
            num="01"
            label="How I work"
            title="Three habits."
            id="hw-title"
          />
          <div className="grid md:grid-cols-3">
            {principles.map((pr, i) => (
              <div
                key={pr.title}
                className="rv up border-line flex flex-col gap-10 border-t py-8 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
                style={d(i * 0.1)}
              >
                <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
                <div>
                  <h3 className="font-display mb-3 text-4xl leading-none font-bold tracking-[-0.04em]">
                    {pr.title}
                  </h3>
                  <p className="text-body text-base leading-normal">{pr.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* awards and education turn the page light */}
      <div data-tone="light" className="tone-light">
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
                    className="font-display text-neon text-[clamp(96px,12vw,140px)] leading-[0.8] font-extrabold tracking-[-0.05em]"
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
                  <p className="text-dim mb-4.5 text-[13px]">
                    {a.where}
                  </p>
                  <p className="text-body max-w-[480px] text-[17px] leading-relaxed">
                    {a.description}
                  </p>
                </div>
                <div className="relative">
                  <div className="media clip aspect-[4/3]">
                    <div className="zoom">
                      <div className="inner">
                        <DitherReveal src={a.image.src}>
                          <Image
                            src={a.image.src}
                            alt={a.image.alt}
                            fill
                            sizes="(min-width: 1024px) 600px, 100vw"
                            className="object-cover"
                          />
                        </DitherReveal>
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

      <section aria-labelledby="ed-title" data-dither="0.15" className="pt-10 pb-24 md:pb-36">
        <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="rv up border-line border-t pt-8">
            <p className="kicker mb-5">03 — Education</p>
            <h2
              id="ed-title"
              className="font-display mb-1.5 text-[clamp(32px,3.5vw,44px)] leading-none font-bold tracking-[-0.04em]"
            >
              {education.degree}
            </h2>
            <p className="text-dim mb-9 text-[13px]">
              {education.school} · {education.period}
            </p>
            <div className="mb-7 flex items-end gap-4.5">
              <p className="font-display text-neon flex-none text-[clamp(80px,24vw,120px)] leading-[0.8] font-bold tracking-[-0.045em]">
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
              <p className="text-body mb-1.5 min-w-0 text-base">
                / 4<br />
                <span className="text-dim">{education.note}</span>
              </p>
            </div>
            <p className="text-body text-base leading-relaxed">
              {education.summary}
            </p>
          </div>
          <div className="rv up border-line border-t pt-8" style={d(0.1)}>
            <p className="label mb-2">Community</p>
            <ol>
              {community.map((c) => (
                <li key={c.role} className="border-line border-t py-4.5">
                  <p className="text-dim mb-1.5 text-[13px]">
                    {c.period}
                  </p>
                  <p className="mb-1 text-[17px] font-medium">{c.role}</p>
                  <p className="text-body text-[15px]">{c.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      </div>

      <section aria-labelledby="gh-title" data-dither="0.2" className="pb-24 md:pb-36">
        <div className="wrap">
          <SectionHead
            num="04"
            label="On GitHub"
            title="Shipping, lately."
            id="gh-title"
          />
          <Contributions />
        </div>
      </section>

      <section aria-labelledby="sk-title" data-dither="0.2" className="pb-24 md:pb-36">
        <div className="wrap">
          <SectionHead
            num="05"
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
