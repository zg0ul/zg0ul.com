import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LetterRise from "@/components/site/LetterRise";
import Tilt from "@/components/site/Tilt";
import { contact } from "@/content/profile";
import portrait from "../../../public/assets/images/portrait.jpeg";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function HomeHero() {
  return (
    <section
      id="top"
      aria-label="Intro"
      data-dither="1"
      className="relative flex items-center lg:min-h-[calc(100svh-96px)]"
    >
      <div className="wrap relative grid w-full gap-12 pt-6 pb-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16 lg:pt-2 lg:pb-24">
        <div className="min-w-0">
          <p
            className="hero-in border-line text-body mb-7 inline-flex h-9 items-center gap-3 rounded-full border bg-[rgb(10_11_15/0.6)] pr-4 pl-3.5 text-sm"
            style={d(0.1)}
          >
            <span className="ping" aria-hidden="true" />
            Full-stack engineer at Goldentik
          </p>
          <LetterRise
            as="h1"
            hero
            lines={["Mohammad", "Zgoul."]}
            step={0.045}
            start={0}
            className="font-display text-[clamp(60px,9vw,136px)] leading-[0.86] font-bold tracking-[-0.055em]"
          />
          <p
            className="hero-in text-dim mt-9 max-w-[34ch] text-[clamp(18px,1.6vw,21px)] leading-normal"
            style={d(0.75)}
          >
            Software engineer from Amman. I build{" "}
            <span className="text-foreground">web platforms</span>,{" "}
            <span className="text-foreground">mobile apps</span> and{" "}
            <span className="text-foreground">AI-powered tools</span>, from
            the database to the pixel.
          </p>
          <div className="hero-in mt-10 flex flex-wrap gap-3" style={d(0.9)}>
            <Link className="btn btn-p" href="#work">
              See my work
              <ArrowRight
                className="size-4"
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </Link>
            <a className="btn btn-g" href={contact.resumePdf} download>
              Download résumé
            </a>
          </div>
        </div>

        <div className="hero-in w-[min(64vw,300px)] sm:w-[340px] lg:w-[min(30vw,380px)]" style={d(0.45)}>
          <Tilt className="portrait-card">
            <div className="border-line-strong relative aspect-[4/5] overflow-hidden rounded-[28px] border shadow-[0_50px_90px_-40px_rgb(0_0_0/0.95)]">
              <Image
                src={portrait}
                alt="Portrait of Mohammad Zgoul"
                fill
                priority
                sizes="(min-width: 1024px) 380px, 64vw"
                placeholder="blur"
                className="object-cover"
              />
              <span className="pcap">
                <i aria-hidden="true" />
                {contact.location} · UTC+3
              </span>
            </div>
          </Tilt>
        </div>
      </div>
    </section>
  );
}
