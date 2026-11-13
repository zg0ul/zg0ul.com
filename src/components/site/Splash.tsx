import { LOGO } from "./ZMark";

// Intro: the <zg0ul> wordmark draws itself, "g0ul" drops out and the brackets
// close around the Z. Pure CSS; only shown when the boot script set html.intro.
export default function Splash() {
  return (
    <div className="splash" aria-hidden="true">
      <svg
        width="440"
        height="200"
        viewBox="0 0 1100 500"
        className="max-w-[80vw] overflow-visible"
      >
        <g className="lft">
          <path className="st" d={LOGO.leftBracket} />
          <path className="st" d={LOGO.z} />
        </g>
        <g className="mid">
          <path className="st" d={LOGO.g} />
          <path className="st" d={LOGO.zero} />
          <polygon className="st" points={LOGO.slash} />
          <path className="st" d={LOGO.u} />
          <path className="st" d={LOGO.l} />
        </g>
        <g className="rgt">
          <path className="st" d={LOGO.rightBracket} />
        </g>
      </svg>
      <div className="sfade flex flex-col items-center gap-3.5">
        <div className="sbar">
          <i />
        </div>
        <span className="text-faint font-mono text-xs tracking-[0.14em] uppercase">
          Mohammad Zgoul · Software engineer
        </span>
      </div>
    </div>
  );
}
