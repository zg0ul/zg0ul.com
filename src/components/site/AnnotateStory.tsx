"use client";

/* eslint-disable @next/next/no-img-element -- case-study images are arbitrary
   storage URLs with unknown dimensions, same as the rest of CaseStudy. */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { AnnoNote, AnnoStep } from "@/lib/annotate";

// One or more annotated screenshots. Always rendered as numbered figures with
// a numbered list (works without JS, on phones and with reduced motion).
// A story of 2+ steps on a roomy desktop becomes a sticky scene: scrolling
// moves through the steps and draws a line from the newest pin to its note.
// Only that one line shows: the notes follow the story's order, not the pins'
// positions, so several lines at once would cross.

const SCENE_MQ =
  "(min-width: 1024px) and (min-height: 700px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const mq = matchMedia(SCENE_MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export default function AnnotateStory({
  steps,
}: {
  steps: AnnoStep[];
}) {
  const wide = useSyncExternalStore(
    subscribe,
    () => matchMedia(SCENE_MQ).matches,
    () => false,
  );
  const scene = wide && steps.length > 1;
  const [hl, setHl] = useState<string | null>(null);
  let n = 0;
  const numbered = steps.map((s) => ({
    ...s,
    notes: s.notes.map((note) => ({ ...note, n: ++n })),
  }));

  if (scene) return <Scene steps={numbered} />;

  return (
    <div className="anno cs-block">
      {numbered.map((s, i) => (
        <figure key={i} className="anno-step">
          {(s.title || s.text) && (
            <figcaption className="anno-copy">
              {steps.length > 1 && (
                <span className="anno-count">
                  <bdi dir="ltr">
                    {String(i + 1).padStart(2, "0")} /{" "}
                    {String(steps.length).padStart(2, "0")}
                  </bdi>
                </span>
              )}
              {s.title && <span className="anno-title">{s.title}</span>}
              {s.text && <span className="anno-text">{s.text}</span>}
            </figcaption>
          )}
          <div className="anno-fig" dir="ltr">
            <img src={s.image} alt="" loading="lazy" />
            {s.notes.map((note) => (
              <button
                key={note.n}
                type="button"
                className="anno-pin"
                style={{ left: `${note.x}%`, top: `${note.y}%` }}
                data-hl={hl === `${note.n}` || undefined}
                aria-label={`Note ${note.n}`}
                onClick={() =>
                  setHl((h) => (h === `${note.n}` ? null : `${note.n}`))
                }
              >
                {note.n}
              </button>
            ))}
          </div>
          {s.notes.length > 0 && (
            <ol className="anno-notes">
              {s.notes.map((note) => (
                <li
                  key={note.n}
                  data-hl={hl === `${note.n}` || undefined}
                  onClick={() => setHl((h) => (h === `${note.n}` ? null : `${note.n}`))}
                >
                  <b aria-hidden="true">{note.n}</b>
                  <span>{note.text}</span>
                </li>
              ))}
            </ol>
          )}
        </figure>
      ))}
    </div>
  );
}

type NumberedStep = AnnoStep & { notes: (AnnoNote & { n: number })[] };

function Scene({ steps }: { steps: NumberedStep[] }) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLOListElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [step, setStep] = useState(0);
  const S = steps.length;

  useEffect(() => {
    const t = track.current!;
    const st = stage.current!;
    const f = fig.current!;
    const sd = side.current!;
    const paths = Array.from(svg.current!.querySelectorAll<SVGPathElement>("path"));
    const pins = Array.from(f.querySelectorAll<HTMLElement>(".anno-pin"));
    const notes = Array.from(sd.querySelectorAll<HTMLElement>("li"));
    const imgs = Array.from(f.querySelectorAll<HTMLImageElement>("img"));
    let current = -1;
    let raf = 0;

    // Where the image actually sits inside the frame (object-fit: contain).
    const imageBox = (i: number) => {
      const fr = f.getBoundingClientRect();
      const im = imgs[i];
      const ar = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : fr.width / fr.height;
      let w = fr.width;
      let h = w / ar;
      if (h > fr.height) {
        h = fr.height;
        w = h * ar;
      }
      return { left: fr.left + (fr.width - w) / 2, top: fr.top + (fr.height - h) / 2, w, h, right: fr.right };
    };

    const layout = () => {
      const s = st.getBoundingClientRect();
      const sideBox = sd.getBoundingClientRect();
      let k = 0;
      steps.forEach((step, i) => {
        const b = imageBox(i);
        step.notes.forEach((note, j) => {
          const ax = b.left + (note.x / 100) * b.w;
          const ay = b.top + (note.y / 100) * b.h;
          pins[k].style.left = `${ax - f.getBoundingClientRect().left}px`;
          pins[k].style.top = `${ay - f.getBoundingClientRect().top}px`;
          const ly = sideBox.top + (sideBox.height * (j + 1)) / (step.notes.length + 1);
          notes[k].style.top = `${ly - sideBox.top}px`;
          const x = b.right + 36 - s.left; // where the line turns, between picture and notes
          const y1 = ay - s.top;
          const y2 = ly - s.top;
          const r = Math.min(12, Math.abs(y2 - y1) / 2);
          const v = Math.sign(y2 - y1) * r;
          paths[k].setAttribute(
            "d",
            `M${ax + 14 - s.left} ${y1} H${x - r} Q${x} ${y1} ${x} ${y1 + v} V${y2 - v} Q${x} ${y2} ${x + r} ${y2} H${sideBox.left - 10 - s.left}`,
          );
          k++;
        });
      });
    };

    const frame = () => {
      raf = 0;
      const r = t.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      t.toggleAttribute("data-active", r.top < innerHeight / 2 && r.bottom > innerHeight / 2);
      const i = Math.min(S - 1, Math.floor(p * S));
      const local = clamp(p * S - i);
      if (i !== current) {
        current = i;
        setStep(i);
      }
      let k = 0;
      steps.forEach((step, si) => {
        const m = step.notes.length;
        const now = si === i ? Math.min(m - 1, Math.floor(((local - 0.1) / 0.75) * m)) : -1;
        step.notes.forEach((_, j) => {
          // notes draw one after another across 10%–85% of their step
          const a = 0.1 + (0.75 * j) / m;
          const d = si !== i ? 0 : clamp((local - a) / (0.75 / m));
          paths[k].style.setProperty("--d", String(d));
          paths[k].toggleAttribute("data-on", j === now);
          pins[k].toggleAttribute("data-on", si === i && d > 0);
          notes[k].toggleAttribute("data-on", si === i && d > 0.85);
          notes[k].toggleAttribute("data-now", j === now);
          k++;
        });
      });
      f.style.setProperty("--p", String(p));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const relayout = () => {
      layout();
      onScroll();
    };
    relayout();
    imgs.forEach((im) => im.addEventListener("load", relayout));
    document.fonts?.ready.then(relayout);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", relayout);
    return () => {
      cancelAnimationFrame(raf);
      imgs.forEach((im) => im.removeEventListener("load", relayout));
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", relayout);
    };
  }, [steps, S]);

  const all = steps.flatMap((s) => s.notes);

  // The lines are drawn from a picture on the left to notes on the right, so
  // the scene keeps that order in Arabic and only its words turn around.
  return (
    <div dir="ltr" className="anno-track cs-block" ref={track} style={{ height: `${100 + S * 55}svh` }}>
      <div className="anno-stage">
        <div className="anno-stage-inner" ref={stage}>
          <div className="anno-caption">
            {steps.map((s, i) => (
              <div key={i} dir="auto" className="anno-copy" data-on={i === step || undefined}>
                <span className="anno-count">
                  <bdi dir="ltr">
                    {String(i + 1).padStart(2, "0")} / {String(S).padStart(2, "0")}
                  </bdi>
                </span>
                {s.title && <span className="anno-title">{s.title}</span>}
                {s.text && <span className="anno-text">{s.text}</span>}
              </div>
            ))}
          </div>
          <div className="anno-frame" ref={fig}>
            {steps.map((s, i) => (
              <img key={i} src={s.image} alt="" data-on={i === step || undefined} />
            ))}
            {all.map((note) => (
              <span key={note.n} className="anno-pin" aria-hidden="true">
                {note.n}
              </span>
            ))}
            <span className="anno-ruler" aria-hidden="true">
              {steps.map((_, i) => (
                <i key={i} style={{ "--f": `clamp(0, calc(var(--p, 0) * ${S} - ${i}), 1)` } as React.CSSProperties} />
              ))}
            </span>
          </div>
          <ol className="anno-side" ref={side}>
            {all.map((note) => (
              <li key={note.n}>
                <b aria-hidden="true">{note.n}</b>
                <span dir="auto">{note.text}</span>
              </li>
            ))}
          </ol>
          <svg className="anno-lines" ref={svg} aria-hidden="true">
            {all.map((note) => (
              <path key={note.n} pathLength={1} />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
