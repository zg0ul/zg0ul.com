import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowUpRight } from "lucide-react";
import CaseStudy, { outline } from "@/components/site/CaseStudy";
import { pageMeta } from "@/lib/og/meta";
import JsonLd from "@/components/site/JsonLd";
import Names from "@/components/site/Names";
import { projectMonth } from "@/lib/project-period";
import { projectGraph } from "@/lib/seo/jsonld";
import ProjectTracker from "@/components/projects/ProjectTracker";
import {
  getProject,
  getProjects,
  projectGroups,
  projectYear,
  techName,
} from "@/lib/projects";

type Params = Promise<{ slug: string }>;

export async function projectParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function projectMetadata(
  params: Params,
  ar: boolean,
): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: ar ? "المشروع غير موجود" : "Project not found" };
  const image =
    p.featured_image && !p.featured_image.startsWith("/_next/")
      ? [p.featured_image]
      : undefined;
  return pageMeta(
    p.title,
    p.short_description.length < 50
      ? [p.short_description, ...(p.technologies ?? []).map(techName)].join(" · ")
      : p.short_description,
    `/projects/${slug}`,
    ar,
    image,
    false,
  );
}

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default async function ProjectPage({
  params,
  ar,
}: {
  params: Params;
  ar: boolean;
}) {
  const { slug } = await params;
  const [project, all] = await Promise.all([
    getProject(slug),
    getProjects(),
  ]);
  if (!project) notFound();

  const p = project;
  const body = p.long_description ?? "";
  const toc = outline(body);
  const idx = all.findIndex((x) => x.slug === p.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const timeline = [projectMonth(p.start_date, ar), projectMonth(p.end_date, ar)]
    .filter(Boolean)
    .join(" — ");
  const groups = projectGroups(p, ar);

  return (
    <>
      <JsonLd data={projectGraph(p)} />
      {process.env.M02_LOCAL !== "1" && (
        <ProjectTracker project={{ slug: p.slug, title: p.title }} />
      )}

      <section
        aria-labelledby="cs-title"
        data-dither="0.25"
        className="relative pt-6 pb-16 lg:pt-10 lg:pb-24"
      >
        <div className="wrap relative">
          <nav
            aria-label={ar ? "مسار الصفحة" : "Breadcrumb"}
            className="hero-in text-dim mb-7 text-sm"
            style={d(0)}
          >
            <Link
              className="nl px-0 text-[13px]"
              href={ar ? "/ar/projects" : "/projects"}
              transitionTypes={["nav-back"]}
            >
              {ar ? "المشاريع" : "Projects"}
            </Link>{" "}
            <span aria-hidden="true">/</span>{" "}
            <bdi className="text-body">{p.title}</bdi>
          </nav>
          <div
            className={
              p.featured_image
                ? "grid gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-12"
                : "grid max-w-4xl gap-y-6"
            }
          >
            <div className="min-w-0 self-end">
              <p className="kicker hero-in mb-5" style={d(0.08)}>
                <Names names={groups} year={projectYear(p)} />
              </p>
              {/* Morph target for the work list's row title: no letter-by-letter
                  entrance here, the title flies in from the list instead. */}
              <ViewTransition
                name={`project-title-${p.slug}`}
                share="morph"
                default="none"
              >
                <h1
                  id="cs-title"
                  data-shared={`project-title-${p.slug}`}
                  className="font-display w-fit max-w-full text-[clamp(44px,5.3vw,84px)] leading-[0.96] font-bold tracking-[-0.04em] [overflow-wrap:anywhere]"
                >
                  <bdi>{p.title}
                  {!p.title.endsWith(".") && (
                    <span className="text-neon">.</span>
                  )}</bdi>
                </h1>
              </ViewTransition>
            </div>
            {p.featured_image && (
              <ViewTransition
                name={`project-${p.slug}`}
                share="morph"
                default="none"
              >
                <div
                  data-shared={`project-${p.slug}`}
                  className="media aspect-video self-center lg:col-start-2 lg:row-span-2 lg:row-start-1"
                >
                  <Image
                    src={p.featured_image}
                    alt={ar ? `غلاف ${p.title}` : `${p.title} cover`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 55vw, 100vw"
                    className="object-contain"
                  />
                </div>
              </ViewTransition>
            )}
            <div className="flex flex-col items-start gap-6">
              <p
                lang="en"
                dir="ltr"
                className="hero-in font-reading text-body max-w-[52ch] text-lg leading-normal font-normal"
                style={d(0.6)}
              >
                {p.short_description}
              </p>
              {(p.github_url || p.live_url) && (
                <div className="hero-in flex flex-wrap gap-3" style={d(0.7)}>
                  {p.live_url && (
                    <a
                      className="btn btn-p"
                      href={p.live_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {p.live_url.startsWith("https://apps.apple.com/")
                        ? ar
                          ? "حمّل من متجر آبل"
                          : "Get it on the App Store"
                        : ar
                          ? "افتح الموقع"
                          : "Live site"}{" "}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  )}
                  {p.github_url && (
                    <a
                      className="btn btn-g"
                      href={p.github_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {ar ? "الشيفرة على GitHub" : "View on GitHub"} ↗
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
          <dl
            className="hero-in border-line mt-12 grid grid-cols-2 gap-6 border-t pt-7 md:grid-cols-4"
            style={d(0.8)}
          >
            {[
              [ar ? "الفترة" : "Timeline", timeline || projectYear(p)],
              [
                ar ? "الفئة" : "Category",
                groups.length ? <Names key="c" names={groups} /> : "—",
              ],
              [
                ar ? "التقنيات" : "Stack",
                p.technologies?.length ? (
                  <Names
                    key="s"
                    names={p.technologies.slice(0, 4).map(techName)}
                  />
                ) : (
                  "—"
                ),
              ],
              [
                ar ? "الروابط" : "Links",
                [
                  p.github_url && "GitHub",
                  p.live_url &&
                    (p.live_url.startsWith("https://apps.apple.com/")
                      ? ar
                        ? "متجر آبل"
                        : "App Store"
                      : ar
                        ? "خارجي"
                        : "External"),
                ]
                  .filter(Boolean)
                  .join(" · ") || "—",
              ],
            ].map(([k, v]) => (
              <div key={k as string}>
                <dt className="label">{k}</dt>
                <dd className="mt-2 text-base">
                  <bdi>{v}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section
        aria-label={ar ? "تفاصيل المشروع" : "Case study"}
        data-dither="0.2"
        className="pb-32"
      >
        <div className="wrap grid grid-cols-1 gap-16 lg:grid-cols-[260px_minmax(0,1fr)]">
          {toc.length > 1 ? (
            <div className="hidden lg:block">
              <nav
                aria-label={ar ? "في هذه الصفحة" : "On this page"}
                className="cs-toc sticky top-28"
              >
                <p className="label mb-4">
                  {ar ? "في هذه الصفحة" : "On this page"}
                </p>
                <ol className="border-line border-s">
                  {toc.map((h, i) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-body hover:text-foreground hover:border-neon -ms-px flex gap-3 border-s border-transparent py-2 ps-4 text-[15px] transition-colors"
                      >
                        <span className="text-dim text-[13px] tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <bdi>{h.title}</bdi>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          ) : (
            <div className="hidden lg:block" />
          )}
          <div className="min-w-0">
            {toc.length > 1 && (
              <details className="cs-toc-m border-line mb-10 rounded-2xl border lg:hidden">
                <summary className="text-body flex min-h-12 cursor-pointer list-none items-center justify-between px-5 text-[13px] tracking-[0.07em] uppercase">
                  {ar ? "في هذه الصفحة" : "On this page"}
                  <span aria-hidden="true">+</span>
                </summary>
                <ol className="border-line border-t px-5 py-3">
                  {toc.map((h, i) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-body flex min-h-11 items-center gap-3 text-[15px]"
                      >
                        <span className="text-dim text-[13px] tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <bdi>{h.title}</bdi>
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <article className="case-prose rv up max-w-[760px] min-w-0">
              {ar && (
                <p className="text-dim">تفاصيل هذا المشروع متوفّرة بالإنجليزية.</p>
              )}
              <div lang="en" dir="ltr">
                <CaseStudy markdown={body} />
              </div>
            </article>
          </div>
        </div>
      </section>

      {next && (
        <section
          aria-label={ar ? "المشروع التالي" : "Next project"}
          className="pb-20 md:pb-30"
        >
          <div className="wrap">
            <Link
              href={`${ar ? "/ar" : ""}/projects/${next.slug}`}
              transitionTypes={["nav-forward"]}
              className="card rv border-line bg-surface grid items-center gap-8 rounded-[28px] border p-6 md:p-10 lg:grid-cols-[1fr_520px] lg:gap-12"
            >
              <div className="up">
                <p className="label mb-4">
                  {ar ? "المشروع التالي" : "Next project"}
                </p>
                <p
                  className="ctitle font-display min-w-0 text-[clamp(48px,7vw,96px)] leading-[0.9] font-[750] tracking-[-0.04em] [overflow-wrap:anywhere]"
                >
                  <bdi>{next.title}</bdi>
                </p>
                <p lang="en" dir="ltr" className="text-body mt-4.5 text-[17px]">
                  {next.short_description}
                </p>
              </div>
              {next.featured_image && (
                // Unnamed for view transitions: this page's cover already
                // carries a project-* name, and two would collide.
                <div className="media clip aspect-[16/9]" style={d(0.15)}>
                  <div className="zoom">
                    <div className="inner">
                      <Image
                        src={next.featured_image}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 520px, 92vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
