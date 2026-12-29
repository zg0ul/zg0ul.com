import { Switches } from "@/components/site/SiteNav";
import { city, cityRooms } from "@/lib/og/meta";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Mail } from "lucide-react";
import type { IconType } from "react-icons";
import {
  FaApple,
  FaGithub,
  FaGooglePlay,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import LetterRise from "@/components/site/LetterRise";
import ResolveHeading from "@/components/site/ResolveHeading";
import ZMark, { Wordmark } from "@/components/site/ZMark";
import { apps } from "@/content/links";
import { contact, socials } from "@/content/profile";

const stores = [
  { key: "appStore", label: "Get it on the App Store", Icon: FaApple },
  { key: "googlePlay", label: "Get it on Google Play", Icon: FaGooglePlay },
  { key: "download", label: "Download the app", Icon: Download },
] as const;

const socialIcons: Record<(typeof socials)[number]["label"], IconType> = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedinIn,
  X: FaXTwitter,
  YouTube: FaYoutube,
  Instagram: FaInstagram,
};

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

// Named click for Insights, which otherwise records only the outbound host.
const event = (...parts: string[]) =>
  ["links", ...parts]
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const row = "btn btn-g bg-surface w-full";

export default function LinksPage({ ar }: { ar: boolean }) {
  return (
    <main
      id="main"
      data-dither="0.3"
      className="mx-auto flex min-h-dvh max-w-[512px] flex-col justify-center px-4 py-12"
    >
      <header className="flex flex-col items-center text-center">
        <Link
          href={ar ? "/ar" : "/"}
          aria-label={ar ? "الصفحة الرئيسية" : "zg0ul, home"}
          className="nav-logo text-neon hero-in inline-flex min-h-11 items-center"
        >
          <span className="nav-wm">
            <Wordmark className="mark-draw h-[30px] w-auto" />
          </span>
        </Link>
        <div className="mt-6">
          <ResolveHeading>
            <LetterRise
              as="h1"
              hero
              lines={ar ? "محمد الزغول" : "Mohammad Zgoul"}
              step={0.03}
              start={0.1}
              className="font-display text-[clamp(36px,11vw,52px)] leading-none font-bold tracking-[-0.04em]"
            />
          </ResolveHeading>
        </div>
        <p
          className="hero-in text-body mt-3 text-base leading-relaxed text-balance"
          style={d(0.1)}
        >
          {ar
            ? "أبني منصات ويب وتطبيقات موبايل وأدوات ذكاء اصطناعي."
            : "I build web platforms, mobile apps and AI tools."}
        </p>
        <div className="flex">
          <Switches cityHref={cityRooms ? city+(ar?"/ar/links":"/links") : undefined} standalone />
        </div>
      </header>

      {apps.length > 0 && (
        <ul
          aria-label={ar ? "تطبيقات وألعاب" : "Apps and games"}
          className="mt-8 grid gap-3"
        >
          {apps.map((app, i) => (
            <li
              key={app.name}
              className="hero-in border-line-strong bg-surface rounded-[24px] border p-4"
              style={d(0.15 + i * 0.05)}
            >
              <div className="flex items-center gap-4">
                <Image
                  src={app.icon}
                  alt=""
                  width={72}
                  height={72}
                  className="size-18 flex-none rounded-[16px]"
                />
                <div className="min-w-0">
                  <h2 className="text-xl leading-tight font-semibold tracking-[-0.02em]">
                    {app.name}
                  </h2>
                  <p className="text-body mt-1 text-[15px] leading-snug">
                    {ar ? app.ar : app.line}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                {stores
                  .filter(({ key }) => app.get[key])
                  .map(({ key, label, Icon }, j) => (
                    <a
                      key={key}
                      href={app.get[key]}
                      download={key === "download" || undefined}
                      data-insights-event={event(app.name, key)}
                      className={`btn justify-center ${i + j === 0 ? "btn-p" : "btn-g"}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                      {ar
                        ? {
                            appStore: "حمّل من متجر آبل",
                            googlePlay: "حمّل من متجر جوجل بلاي",
                            download: "حمّل التطبيق",
                          }[key]
                        : label}
                      <span className="sr-only">: {app.name}</span>
                    </a>
                  ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ul
        aria-label={
          ar ? "الأعمال والحسابات والتواصل" : "Work, profiles and contact"
        }
        className="mt-6 grid gap-3"
      >
        <li className="hero-in" style={d(0.25)}>
          <Link
            href={ar ? "/ar/projects" : "/projects"}
            className={row}
            data-insights-event={event("work")}
          >
            <ZMark className="h-4 w-5" />
            {ar ? "شاهد أعمالي" : "See my work"}
            <ArrowRight
              className="ms-auto size-4"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </Link>
        </li>
        {socials.map(({ label, url }, i) => {
          const Icon = socialIcons[label];
          return (
            <li key={label} className="hero-in" style={d(0.3 + i * 0.05)}>
              <a
                href={url}
                rel="me"
                className={row}
                data-insights-event={event(label)}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
                <ArrowUpRight
                  className="text-dim ms-auto size-4"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </a>
            </li>
          );
        })}
        <li className="hero-in" style={d(0.3 + socials.length * 0.05)}>
          <a
            href={`mailto:${contact.email}`}
            className={row}
            data-insights-event={event("email")}
          >
            <Mail className="size-5" strokeWidth={2.2} aria-hidden="true" />
            {ar ? "راسلني" : "Email me"}
          </a>
        </li>
      </ul>
    </main>
  );
}
