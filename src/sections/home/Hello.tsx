import Image from "next/image";
import DitherReveal from "@/components/site/DitherReveal";
import PixelScenes from "@/components/site/PixelScenes";
import { intro } from "@/content/profile";
import portrait from "../../../public/assets/images/portrait.jpeg";

// About: the portrait resolves out of the dither, the copy says how I work
// (the hero already says who and what), and three pixel scenes illustrate it.
export default function Hello() {
  return (
    <section id="hello" aria-labelledby="hello-title" data-dither="0.2" className="hello">
      <div className="wrap hello-grid rv">
        <figure className="hello-pf up">
          <DitherReveal src={portrait.src}>
            <Image
              src={portrait}
              alt="Portrait of Mohammad Zgoul"
              fill
              sizes="(min-width: 1024px) 40vw, 92vw"
              placeholder="blur"
              className="object-cover"
            />
          </DitherReveal>
          <figcaption className="pcap">
            <i aria-hidden="true" />
            Currently at Goldentik
          </figcaption>
        </figure>
        <div className="hello-txt">
          <p className="kicker up">About</p>
          <h2 id="hello-title" className="hello-h up" style={{ "--d": "0.08s" } as React.CSSProperties}>
            {intro.title}
          </h2>
          <p className="hello-body up" style={{ "--d": "0.16s" } as React.CSSProperties}>
            {intro.body}
          </p>
          <div className="up" style={{ "--d": "0.26s" } as React.CSSProperties}>
            <PixelScenes />
          </div>
        </div>
      </div>
    </section>
  );
}
