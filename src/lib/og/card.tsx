// Branded share card (Open Graph / X) for the public pages: night ground, the
// Bayer dither field framing the edges, the <zg0ul> mark, then the page's own
// kicker, title and line. Rendered at build time by each route's
// opengraph-image.tsx (no request-time APIs, so the PNG is static).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LOGO } from "@/components/site/ZMark";

export const OG_SIZE = { width: 1200, height: 630 };

const NIGHT = "#0a0b0f";
const INK = "#f4f5f2";
const DIM = "#9fa29c";
const NEON = "#74c56b";

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

// Value-noise fbm, same shape as the site's DitherField and the GitHub hero.
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
const fbm = (x: number, y: number) =>
  (noise(x, y) * 0.5 + noise(2 * x, 2 * y) * 0.25 + noise(4 * x, 4 * y) * 0.125) / 0.875;
const smooth = (e0: number, e1: number, v: number) => {
  const t = Math.min(Math.max((v - e0) / (e1 - e0), 0), 1);
  return t * t * (3 - 2 * t);
};

/** The field as an SVG data URI. `seed` shifts the noise so each page differs. */
function field(seed: number) {
  const { width: W, height: H } = OG_SIZE;
  const cell = 12;
  const size = cell - 2;
  let dim = "";
  let bright = "";
  for (let r = 0; r < H / cell; r++) {
    for (let c = 0; c < W / cell; c++) {
      const x = c * cell;
      const y = r * cell;
      const cx = x + cell / 2;
      const cy = y + cell / 2;
      // Clear oval behind the centred text; density rises toward the edges.
      const ex = (cx - W / 2) / 470;
      const ey = (cy - H / 2) / 250;
      const edge = smooth(0.75, 1.35, Math.hypot(ex, ey));
      const d = smooth(0.36, 0.76, fbm(cx * 0.006 + seed, cy * 0.009 + seed * 0.7)) * edge;
      const th = (BAYER[r % 4][c % 4] + 0.5) / 16;
      if (th >= d) continue;
      const cellPath = `M${x} ${y}h${size}v${size}h-${size}z`;
      if (th < d - 0.55) bright += cellPath;
      else dim += cellPath;
    }
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
    `<path d="${dim}" fill="${NEON}" fill-opacity="0.34"/>` +
    `<path d="${bright}" fill="${NEON}" fill-opacity="0.8"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const fonts = Promise.all([
  readFile(join(process.cwd(), "src/lib/og/ChakraPetch-Bold.ttf")),
  readFile(join(process.cwd(), "src/lib/og/ChakraPetch-Medium.ttf")),
]);

export async function ogCard({
  kicker,
  title,
  line,
  seed,
}: {
  kicker?: string;
  title: string;
  line: string;
  seed: number;
}) {
  const [bold, medium] = await fonts;
  const titleSize = title.length > 26 ? 72 : title.length > 18 ? 90 : 104;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: NIGHT,
          fontFamily: "Chakra Petch",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- satori, not the DOM */}
        <img
          src={field(seed)}
          width={OG_SIZE.width}
          height={OG_SIZE.height}
          style={{ position: "absolute", top: 0, left: 0 }}
          alt=""
        />
        <svg width={230} height={80} viewBox="10 55 1080 375" fill={NEON}>
          <path d={LOGO.leftBracket} />
          <path d={LOGO.z} />
          <path d={LOGO.g} />
          <path d={LOGO.zero} />
          <polygon points={LOGO.slash} />
          <path d={LOGO.u} />
          <path d={LOGO.l} />
          <path d={LOGO.rightBracket} />
        </svg>
        {kicker ? (
          <div style={{ marginTop: 34, fontSize: 28, fontWeight: 500, color: NEON }}>
            {kicker}
          </div>
        ) : null}
        <div
          style={{
            display: "flex",
            marginTop: kicker ? 6 : 30,
            fontSize: titleSize,
            fontWeight: 700,
            letterSpacing: "-0.04em",
            lineHeight: 1,
            color: INK,
          }}
        >
          {title.replace(/\.$/, "")}
          {title.endsWith(".") ? <span style={{ color: NEON }}>.</span> : null}
        </div>
        <div
          style={{
            marginTop: 26,
            maxWidth: 820,
            textAlign: "center",
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1.35,
            color: DIM,
          }}
        >
          {line}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 34,
            fontSize: 24,
            fontWeight: 500,
            color: INK,
          }}
        >
          zg0ul.com
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Chakra Petch", data: bold, weight: 700, style: "normal" },
        { name: "Chakra Petch", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
