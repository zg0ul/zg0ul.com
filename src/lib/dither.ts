// Dither reveal shared by the home work stage and the /projects index: a canvas
// over the real image shows it as a green ordered (Bayer) dither, then dissolves
// cell by cell on a timer. The real <Image> underneath is always the content;
// the canvas is decoration, so nothing breaks if the pixels can't be read.

// Same-origin image-optimizer URL, so the pixels can be read into a canvas.
// Widths must be in Next's device/image sizes; quality 75 is the default allowed one.
export const optimized = (src: string, w: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

// ---------- dither reveal: a canvas over the real image dissolves cell by cell ----------

interface Prepared {
  w: number;
  h: number;
  dith: Uint8ClampedArray;
  thr: Float32Array;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const prepared = new Map<string, Promise<Prepared | null>>();

function prepare(src: string, w: number, h: number): Promise<Prepared | null> {
  const key = `${src}@${w}x${h}`;
  let p = prepared.get(key);
  if (p) return p;
  p = new Promise((done) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true })!;
        const s = Math.max(w / img.width, h / img.height);
        x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        const src = x.getImageData(0, 0, w, h).data;
        // Covers are mostly dark UI: stretch luminance between its 5th and
        // 95th percentiles so the dither keeps the image's structure.
        const hist = new Uint32Array(256);
        for (let i = 0; i < src.length; i += 4)
          hist[(src[i] * 0.3 + src[i + 1] * 0.59 + src[i + 2] * 0.11) | 0]++;
        const pct = (q: number) => {
          let acc = 0;
          for (let v = 0; v < 256; v++) if ((acc += hist[v]) >= w * h * q) return v;
          return 255;
        };
        const lo = pct(0.05);
        const span = Math.max(24, pct(0.95) - lo);
        const dith = new Uint8ClampedArray(w * h * 4);
        const thr = new Float32Array(w * h);
        const cell = Math.max(2, Math.round(3 * Math.min(devicePixelRatio || 1, 2)));
        for (let yy = 0; yy < h; yy++) {
          for (let xx = 0; xx < w; xx++) {
            const cx = (xx / cell) | 0;
            const cy = (yy / cell) | 0;
            const k = yy * w + xx;
            const b = (BAYER[(cy & 3) * 4 + (cx & 3)] + 0.5) / 16;
            thr[k] = b;
            const j = (Math.min(h - 1, cy * cell) * w + Math.min(w - 1, cx * cell)) * 4;
            const lum = (src[j] * 0.3 + src[j + 1] * 0.59 + src[j + 2] * 0.11 - lo) / span;
            const on = lum > b;
            dith[k * 4] = on ? 116 : 14;
            dith[k * 4 + 1] = on ? 197 : 22;
            dith[k * 4 + 2] = on ? 107 : 16;
            dith[k * 4 + 3] = 255;
          }
        }
        done({ w, h, dith, thr });
      } catch {
        done(null);
      }
    };
    img.onerror = () => done(null);
    img.src = optimized(src, 384);
  });
  prepared.set(key, p);
  return p;
}

/** Draws the fully dithered frame; null if the image can't be read. */
export async function paint(cv: HTMLCanvasElement, src: string) {
  // Layout size, not getBoundingClientRect: a panel mid scale-in would
  // otherwise measure smaller and miss the pre-dithered frame.
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(cv.offsetWidth * dpr));
  const h = Math.max(1, Math.round(cv.offsetHeight * dpr));
  const prep = await prepare(src, w, h);
  if (!prep) return null;
  cv.width = w;
  cv.height = h;
  const out = new ImageData(w, h);
  out.data.set(prep.dith);
  cv.getContext("2d")!.putImageData(out, 0, 0);
  return { prep, out };
}

/** Resolves once the real image under the canvas is loaded and decoded, so
 *  the dissolve never uncovers an empty frame (gives up after 3s). */
const loaded = (img: HTMLImageElement | null | undefined) =>
  !img
    ? Promise.resolve()
    : Promise.race([
        img.decode().catch(() => {}),
        new Promise<void>((done) => setTimeout(done, 3000)),
      ]);

/** Dissolves the dither into the image underneath, cell by cell. */
export async function reveal(cv: HTMLCanvasElement, src: string, ms: number, alive: () => boolean) {
  const under = cv.parentElement?.querySelector("img");
  const [painted] = await Promise.all([paint(cv, src), loaded(under)]);
  if (!painted || !alive()) {
    if (!painted) cv.dataset.state = "done";
    return;
  }
  const { prep, out } = painted;
  const o = out.data;
  const ctx = cv.getContext("2d")!;
  cv.dataset.state = "on";
  const t0 = performance.now();
  await new Promise<void>((done) => {
    const step = (now: number) => {
      if (!alive()) return done();
      const t = Math.min(1, (now - t0) / ms);
      const p = t * t * (3 - 2 * t) * 1.02;
      for (let i = 0, n = prep.thr.length; i < n; i++) o[i * 4 + 3] = prep.thr[i] < p ? 0 : 255;
      ctx.putImageData(out, 0, 0);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  if (alive()) cv.dataset.state = "done";
}

