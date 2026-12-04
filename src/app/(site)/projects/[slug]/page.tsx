import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowUpRight } from "lucide-react";
import CaseStudy, { outline } from "@/components/site/CaseStudy";
import ProjectTracker from "@/components/projects/ProjectTracker";
import {
  getProject,
  getProjects,
  projectGroups,
  projectYear,
  techName,
} from "@/lib/projects";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return { title: "Project not found" };
  const image = p.featured_image
    ? [`${p.featured_image}?width=1200&height=630&resize=cover&format=webp`]
    : undefined;
  return {
    title: p.title,
    description: p.short_description,
    alternates: { canonical: `https://zg0ul.com/projects/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.short_description,
      url: `https://zg0ul.com/projects/${p.slug}`,
      images: image,
    },
    twitter: {
      card: "summary_large_image",
      title: p.title,
      description: p.short_description,
      images: image,
    },
  };
}

const fmt = (d: string | null) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const p = project;
  const body = p.long_description ?? "";
  const toc = outline(body);
  const idx = all.findIndex((x) => x.slug === p.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const timeline = [fmt(p.start_date), fmt(p.end_date)]
    .filter(Boolean)
    .join(" — ");
  const groups = projectGroups(p);

  return (
    <>
      <ProjectTracker project={{ slug: p.slug, title: p.title }} />

      <section
        aria-labelledby="cs-title"
        data-dither="0.8"
        className="relative pt-12 pb-14"
      >
        <div className="wrap relative">
          <nav
            aria-label="Breadcrumb"
            className="hero-in text-dim mb-7 text-sm"
            style={d(0)}
          >
            <Link
              className="nl px-0 text-[13px]"
              href="/projects"
              transitionTypes={["nav-back"]}
            >
              Projects
            </Link>{" "}
            <span aria-hidden="true">/</span>{" "}
            <span className="text-body">{p.title}</span>
          </nav>
          <p className="kicker hero-in mb-5" style={d(0.08)}>
            {[...groups, projectYear(p)].join(" · ")}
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
              className="font-display w-fit text-[clamp(52px,10vw,150px)] leading-[0.88] font-[750] tracking-[-0.04em]"
            >
              {p.title}
              {!p.title.endsWith(".") && <span className="text-neon">.</span>}
            </h1>
          </ViewTransition>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
            <p
              className="hero-in text-body max-w-[620px] text-[clamp(18px,1.6vw,21px)] leading-normal"
              style={d(0.6)}
            >
              {p.short_description}
            </p>
            <div className="hero-in flex flex-wrap gap-3" style={d(0.7)}>
              {p.live_url && (
                <a
                  className="btn btn-p"
                  href={p.live_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Live site{" "}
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
                  View on GitHub ↗
                </a>
              )}
            </div>
          </div>
          <dl
            className="hero-in border-line mt-12 grid grid-cols-2 gap-6 border-t pt-7 md:grid-cols-4"
            style={d(0.8)}
          >
            {[
              ["Timeline", timeline || "—"],
              ["Category", groups.join(" · ") || "—"],
              [
                "Stack",
                (p.technologies ?? []).slice(0, 4).map(techName).join(" · ") ||
                  "—",
              ],
              [
                "Links",
                [p.github_url && "GitHub", p.live_url && "Live"]
                  .filter(Boolean)
                  .join(" · ") || "—",
              ],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mt-2 text-base">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {p.featured_image && (
        <section aria-label="Cover" className="pb-20 md:pb-28">
          <div className="wrap">
            {/* Morph target for the project card image (no clip reveal, so the morph lands on a visible frame). */}
            <ViewTransition
              name={`project-${p.slug}`}
              share="morph"
              default="none"
            >
              <div className="media aspect-[16/9] lg:aspect-[2/1]">
                <div data-par="0.12" className="absolute inset-0 scale-[1.12]">
                  <Image
                    src={p.featured_image}
                    alt={`${p.title} cover`}
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </ViewTransition>
          </div>
        </section>
      )}

      <section aria-label="Case study" data-dither="0.2" className="pb-32">
        <div className="wrap grid grid-cols-1 gap-16 lg:grid-cols-[260px_minmax(0,1fr)]">
          {toc.length > 1 ? (
            <div className="hidden lg:block">
              <nav aria-label="On this page" className="cs-toc sticky top-28">
                <p className="label mb-4">On this page</p>
                <ol className="border-line border-l">
                  {toc.map((h, i) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-body hover:text-foreground hover:border-neon -ml-px flex gap-3 border-l border-transparent py-2 pl-4 text-[15px] transition-colors"
                      >
                        <span className="text-dim text-[13px] tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {h.title}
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
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-5 text-[13px] tracking-[0.07em] text-body uppercase">
                  On this page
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
                        {h.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <article className="case-prose rv up max-w-[760px] min-w-0">
              <CaseStudy markdown={body} />
            </article>
          </div>
        </div>
      </section>

      {next && (
        <section aria-label="Next project" className="pb-20 md:pb-30">
          <div className="wrap">
            <Link
              href={`/projects/${next.slug}`}
              data-cur="view"
              transitionTypes={["nav-forward"]}
              className="card rv border-line bg-surface grid items-center gap-8 rounded-[28px] border p-6 md:p-10 lg:grid-cols-[1fr_520px] lg:gap-12"
            >
              <div className="up">
                <p className="label mb-4">Next project</p>
                <p className="ctitle font-display text-[clamp(48px,7vw,96px)] leading-[0.9] font-[750] tracking-[-0.04em]">
                  {next.title}
                </p>
                <p className="text-body mt-4.5 text-[17px]">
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
