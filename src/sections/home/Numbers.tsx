import SectionHead from "@/components/site/SectionHead";
import CountUp from "@/components/site/CountUp";
import { numbers } from "@/content/profile";

// "The short version": four facts as a typographic row (no cards).
export default function Numbers() {
  return (
    <section
      aria-labelledby="nm-title"
      data-dither="0.4"
      className="pt-10 pb-24 md:pb-36"
    >
      <div className="wrap">
        <SectionHead
          num="03"
          label="In numbers"
          title="The short version"
          id="nm-title"
        />
        <dl className="nums rv">
          {numbers.map((n, i) => (
            <div
              key={n.label}
              className="num up"
              style={{ "--d": `${i * 0.09}s` } as React.CSSProperties}
            >
              <dt className="sr-only">{n.label}</dt>
              <dd>
                <span className="num-big" aria-hidden="true">
                  <CountUp value={n.value} />
                  {n.suffix && <em>{n.suffix}</em>}
                </span>
                <span className="sr-only">
                  {n.value}
                  {n.suffix}
                </span>
                <span className="num-label" aria-hidden="true">
                  {n.label}
                </span>
                <span className="num-src">{n.source}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
