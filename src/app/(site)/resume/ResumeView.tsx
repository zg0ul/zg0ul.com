import Link from "next/link";
import { getProjects } from "@/lib/projects";
import { Download } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import identity from "@/content/identity.json";
import { arabicResume } from "@/content/resume-ar";
import englishResume from "@/content/resume.json";

export default async function ResumePage({ ar }: { ar: boolean }) {
  const published = new Set((await getProjects()).map((p) => p.slug));
  const resume = ar ? arabicResume : englishResume;
  return (
    <article className="wrap relative pt-8 pb-24 lg:pt-12" data-dither="0.18">
      <header className="mb-12 lg:mb-16">
        <p className="kicker mb-4">{resume.name}</p>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <LetterRise
            as="h1"
            hero
            lines={ar ? "السيرة الذاتية." : "Résumé."}
            step={0.05}
            start={0.1}
            className="font-display text-[clamp(64px,8.5vw,128px)] leading-[0.9] font-bold tracking-[-0.04em]"
          />
          <a className="btn btn-p" href={identity.pdf} download>
            {ar ? "حمّل النسخة الإنجليزية (PDF)" : "Download PDF (English)"}{" "}
            <Download className="size-4" aria-hidden="true" />
          </a>
        </div>
        <p className="font-reading text-body mt-8 max-w-[68ch] text-lg leading-relaxed font-normal lg:text-xl">
          {resume.summary}
        </p>
        <div className="text-dim mt-5 flex flex-wrap items-center gap-x-5 text-sm">
          {resume.contact.map(({ label, url }) =>
            url ? (
              <a
                key={label}
                className="hover:text-neon inline-flex min-h-11 items-center underline underline-offset-4"
                href={url}
              >
                <bdi dir="ltr">{label}</bdi>
              </a>
            ) : (
              <span key={label}>{label}</span>
            ),
          )}
        </div>
      </header>
      <section className="resume-section">
        <h2>{ar ? "المهارات" : "Skills"}</h2>
        <dl className="grid gap-5 sm:grid-cols-2">
          {resume.skills.map(({ label, detail }) => (
            <div key={label}>
              <dt className="mb-1 text-lg font-semibold">{label}</dt>
              <dd>
                <bdi>{detail}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      {resume.sections.map((section) => (
        <section className="resume-section" key={section.title}>
          <h2>{section.title}</h2>
          <div className="divide-line min-w-0 divide-y">
            {section.entries.map((entry) => {
              const slug = "caseSlug" in entry ? entry.caseSlug : undefined;
              return (
                <div key={entry.title} className="py-8 first:pt-0 last:pb-0">
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:gap-6">
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight">
                      {"url" in entry && entry.url ? (
                        <a
                          className="hover:text-neon underline decoration-1 underline-offset-4"
                          href={entry.url}
                        >
                          <bdi>{entry.title}</bdi> ↗
                        </a>
                      ) : (
                        <bdi>{entry.title}</bdi>
                      )}
                    </h3>
                    <span className="text-dim shrink-0 text-sm sm:pt-1.5">
                      <bdi
                        dir={
                          /^\d{4} – \d{4}$/.test(entry.period) ? "ltr" : "auto"
                        }
                      >
                        {entry.period}
                      </bdi>
                    </span>
                  </div>
                  <p className="mt-2">
                    <bdi>{entry.detail}</bdi>
                    {"location" in entry && (
                      <span className="text-dim"> · {entry.location}</span>
                    )}
                  </p>
                  {entry.points.length > 0 && (
                    <ul className="marker:text-neon mt-4 list-disc space-y-3 ps-5">
                      {entry.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  )}
                  {slug && published.has(slug) && (
                    <Link
                      className="nl mt-3 inline-flex min-h-11 items-center text-sm"
                      href={`${ar ? "/ar" : ""}/projects/${slug}`}
                    >
                      {ar ? "تفاصيل المشروع" : "Read the case study"} ·{" "}
                      <bdi>{entry.title}</bdi>
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </article>
  );
}
