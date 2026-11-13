import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUpRight } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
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

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

const text = (children: React.ReactNode): string =>
  Array.isArray(children)
    ? children.map(text).join("")
    : typeof children === "string"
      ? children
      : "";

// Headings get ids for the section index. The page title is the only h1, and
// markdown that starts at "###" is shifted up so headings never skip a level.
const mdComponents = (shift: boolean): Components => {
  const h = (Tag: "h2" | "h3" | "h4") =>
    function Heading({ children }: { children?: React.ReactNode }) {
      return <Tag id={slugify(text(children))}>{children}</Tag>;
    };
  return {
    h1: h("h2"),
    h2: h("h2"),
    h3: h(shift ? "h2" : "h3"),
    h4: h(shift ? "h3" : "h4"),
    a: ({ href, children }) => (
      <a
        href={href}
        {...(href?.startsWith("http")
          ? { target: "_blank", rel: "noreferrer" }
          : {})}
      >
        {children}
      </a>
    ),
  };
};

/** Section index from the markdown: "##" headings, or "###" when there are none. */
function outline(markdown: string) {
  const h2 = [...markdown.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  const list = h2.length
    ? h2
    : [...markdown.matchAll(/^###\s+(.+)$/gm)].map((m) => m[1].trim());
  return list.map((t) => ({ title: t.replace(/[`*_~]/g, ""), id: slugify(t) }));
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

      <section aria-labelledby="cs-title" className="relative pt-12 pb-14">
        <div
          className="halo -top-[360px] -left-[200px] size-[760px]"
          aria-hidden="true"
        />
        <div className="wrap relative">
          <nav
            aria-label="Breadcrumb"
            className="hero-in text-faint mb-7 font-mono text-[13px]"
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
          <LetterRise
            as="h1"
            id="cs-title"
            hero
            lines={p.title.endsWith(".") ? p.title : `${p.title}.`}
            step={0.035}
            start={0.1}
            className="font-display text-[clamp(56px,10vw,150px)] leading-[0.86] font-[750] tracking-[-0.055em]"
          />
          <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
            <p
              className="hero-in text-dim max-w-[620px] text-[clamp(18px,1.6vw,21px)] leading-normal"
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

      <section aria-label="Case study" className="pb-32">
        <div className="wrap grid gap-16 lg:grid-cols-[260px_minmax(0,1fr)]">
          {toc.length > 1 ? (
            <div className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-28">
                <p className="label mb-4">On this page</p>
                <ol className="border-line border-l">
                  {toc.map((h, i) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="text-dim hover:text-foreground hover:border-neon -ml-px flex gap-3 border-l border-transparent py-2 pl-4 text-sm transition-colors"
                      >
                        <span className="text-faint font-mono text-xs">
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
          <article className="case-prose rv up max-w-[760px] min-w-0">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={mdComponents(!/^##\s/m.test(body))}
            >
              {body}
            </ReactMarkdown>
          </article>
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
                <p className="ctitle font-display text-[clamp(48px,7vw,96px)] leading-[0.9] font-[750] tracking-[-0.055em]">
                  {next.title}
                </p>
                <p className="text-dim mt-4.5 text-[17px]">
                  {next.short_description}
                </p>
              </div>
              {next.featured_image && (
                <ViewTransition
                  name={`project-${next.slug}`}
                  share="morph"
                  default="none"
                >
                  <div className="media clip aspect-[16/9]" style={d(0.15)}>
                    <div className="zoom">
                      <div className="inner">
                        <Image
                          src={next.featured_image}
                          alt=""
                          fill
                          sizes="520px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </ViewTransition>
              )}
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
