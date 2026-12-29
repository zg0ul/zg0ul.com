import identity from "@/content/identity.json";
import { arabicResume } from "@/content/resume-ar";
import resume from "@/content/resume.json";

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
import { principlesAr, education, principles, skills } from "@/content/profile";
import portrait from "../../../../public/assets/images/portrait.jpeg";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function AboutPage({ ar }: { ar: boolean }) {
  const locale = identity[ar ? "ar" : "en"];
  const cv = ar ? arabicResume : resume;
  const community = cv.sections[4].entries;
  const awards = cv.sections[3].entries.map((entry, i) => ({
    ...entry,
    image: ["GITEX2.jpg", "orange2.jpg", "FVTU.jpg"][i],
    inset: ["GITEX1.jpg", "orange1.jpg"][i],
    alt: (ar
      ? [
          "فريقنا على منصة جيتكس",
          "نماذج النظارة في جناح ساراب",
          "تسلّم الشهادة في مسابقة بايثون",
        ]
      : [
          "Our team on stage at GITEX",
          "Glasses prototypes at the SARAB booth",
          "Receiving a Python competition certificate",
        ])[i],
  }));
  return (
    <>
      <JsonLd data={profilePageGraph(ar)} />
      <section
        aria-labelledby="ab-title"
        data-dither="0.25"
        className="relative pt-14 pb-20 md:pb-30"
      >
        <div className="wrap relative grid items-center gap-16 lg:grid-cols-[1.35fr_1fr] lg:gap-18">
          <div>
            <p className="kicker hero-in mb-5" style={d(0.1)}>
              {ar ? "نبذة عني" : "About"}
            </p>
            <ResolveHeading>
              <LetterRise
                as="h1"
                id="ab-title"
                hero
                lines={
                  ar
                    ? ["من قاعدة", "البيانات", "إلى الشاشة."]
                    : ["From the", "database", "to the pixel."]
                }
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
                <bdi>{locale.name}</bdi> ·{" "}
                <bdi>{ar ? identity.name : identity.arabicName}</bdi> ·{" "}
                <bdi>zg0ul</bdi>
              </p>
              <p>{locale.intro}</p>
              <p>{locale.bio}</p>
              <p>{locale.recruiter}</p>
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
                  alt={ar ? "صورة محمد الزغول" : "Portrait of Mohammad Zgoul"}
                  fill
                  priority
                  sizes="(min-width: 1024px) 420px, 72vw"
                  placeholder="blur"
                  className="object-cover"
                />
                <span className="pcap">
                  <i aria-hidden="true" />
                  {ar ? "عمّان، الأردن" : "Amman, Jordan"} · <bdi>UTC+3</bdi>
                </span>
              </div>
            </Tilt>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="hw-title"
        data-dither="0.2"
        className="pb-24 md:pb-36"
      >
        <div className="wrap">
          <SectionHead
            num="01"
            label={ar ? "طريقتي في العمل" : "How I work"}
            title={ar ? "ثلاث عادات." : "Three habits."}
            id="hw-title"
          />
          <div className="grid md:grid-cols-3">
            {(ar ? principlesAr : principles).map((pr, i) => (
              <div
                key={pr.title}
                className="rv up border-line flex flex-col gap-10 border-t py-8 md:border-s md:px-8 md:first:border-s-0 md:first:ps-0"
                style={d(i * 0.1)}
              >
                <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
                <div>
                  <h3 className="font-display mb-3 text-4xl leading-none font-bold tracking-[-0.04em]">
                    {pr.title}
                  </h3>
                  <p className="text-body text-base leading-normal">
                    {pr.body}
                  </p>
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
              label={ar ? "الجوائز" : "Awards"}
              title={ar ? "على المنصّة." : "On the podium."}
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
                    <h3 className="font-display mb-3 text-[clamp(30px,3.2vw,40px)] font-bold">
                      {a.title}
                    </h3>
                    <p className="text-dim mb-4.5 text-sm">{a.period}</p>
                    <p className="text-body max-w-[480px] text-[17px] leading-relaxed">
                      {i === 0 ? locale.award : a.detail}
                    </p>
                    {i === 0 && (
                      <a
                        className="btn btn-g mt-5"
                        href={identity.report}
                        hrefLang="ar"
                      >
                        {ar
                          ? "اقرأ تقرير وكالة الجامعة الإخبارية"
                          : "Read the Arabic report"}
                      </a>
                    )}
                  </div>
                  <div className="relative">
                    <div className="media clip aspect-[4/3]">
                      <div className="zoom">
                        <div className="inner">
                          <DitherReveal
                            src={`/assets/images/awards/${a.image}`}
                          >
                            <Image
                              src={`/assets/images/awards/${a.image}`}
                              alt={a.alt}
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
                              src={`/assets/images/awards/${a.inset}`}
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

        <section
          aria-labelledby="ed-title"
          data-dither="0.15"
          className="pt-10 pb-24 md:pb-36"
        >
          <div className="wrap grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
            <div className="rv up border-line border-t pt-8">
              <p className="kicker mb-5">03 — {ar ? "التعليم" : "Education"}</p>
              <h2
                id="ed-title"
                className="font-display mb-1.5 text-[clamp(32px,3.5vw,44px)] leading-none font-bold tracking-[-0.04em]"
              >
                {ar ? "بكالوريوس هندسة الميكاترونكس" : education.degree}
              </h2>
              <p className="text-dim mb-9 text-[13px]">
                {ar ? "الجامعة الهاشمية" : education.school} ·{" "}
                <bdi dir="ltr">{education.period}</bdi>
              </p>
              <p className="text-body text-base leading-relaxed">
                {cv.sections[2].entries[0].points[0]}
              </p>
            </div>
            <div className="rv up border-line border-t pt-8" style={d(0.1)}>
              <p className="label mb-2">{ar ? "المجتمع" : "Community"}</p>
              <ol>
                {community.map((c) => (
                  <li key={c.title} className="border-line border-t py-4.5">
                    <p className="text-dim mb-1.5 text-[13px]">
                      <bdi dir="ltr">{c.period}</bdi>
                    </p>
                    <p className="mb-1 text-[17px] font-medium">{c.title}</p>
                    <p className="text-body text-[15px]">{c.detail}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="gh-title"
        data-dither="0.2"
        className="pb-24 md:pb-36"
      >
        <div className="wrap">
          <SectionHead
            num="04"
            label={ar ? "على GitHub" : "On GitHub"}
            title={ar ? "أحدث أعمالي." : "Shipping, lately."}
            id="gh-title"
          />
          <Contributions ar={ar} />
        </div>
      </section>

      <section
        aria-labelledby="sk-title"
        data-dither="0.2"
        className="pb-24 md:pb-36"
      >
        <div className="wrap">
          <SectionHead
            num="05"
            label={ar ? "أدواتي" : "Toolbox"}
            title={ar ? "ما أستخدمه." : "What I reach for."}
            id="sk-title"
          />
          <ul className="border-line border-b">
            {skills.map((s, i) => (
              <li
                key={
                  ar
                    ? [
                        "واجهات الويب",
                        "الخدمات الخلفية",
                        "الموبايل",
                        "الذكاء الاصطناعي",
                        "البنية التحتية",
                        "الأجهزة",
                      ][i]
                    : s.group
                }
                className="rv up border-line grid items-center gap-5 border-t py-6.5 md:grid-cols-[240px_1fr] md:gap-8"
                style={d(i * 0.06)}
              >
                <span className="font-display text-3xl font-semibold tracking-[-0.03em]">
                  {ar
                    ? [
                        "واجهات الويب",
                        "الخدمات الخلفية",
                        "الموبايل",
                        "الذكاء الاصطناعي",
                        "البنية التحتية",
                        "الأجهزة",
                      ][i]
                    : s.group}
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

      <CtaBand ar={ar} />
    </>
  );
}
