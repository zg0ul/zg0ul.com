// Draws the site's cursors into public/assets/cursor: a tailless arrow about the
// size of the system one, corners cut like the logo's, white, and neon over
// anything clickable.
// PNG, not SVG: Safari doesn't draw SVG cursors. The hotspot lives in site.css.
import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const out = new URL("../public/assets/cursor/", import.meta.url);
const arrow = "M2.5 2.5V15L3.7 15.5L6.9 11.7L12 11.4L12.5 10.2Z";

await mkdir(out, { recursive: true });
for (const [name, fill] of [["point", "#f4f5f2"], ["link", "#74c56b"]])
  for (const scale of [1, 2]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="${20 * scale}" height="${20 * scale}"><path d="${arrow}" fill="${fill}" stroke="#0a0b0f" stroke-width="2" stroke-linejoin="round" paint-order="stroke"/></svg>`;
    await sharp(Buffer.from(svg))
      .png({ palette: true })
      .toFile(new URL(`${name}${scale === 2 ? "@2x" : ""}.png`, out).pathname);
  }
