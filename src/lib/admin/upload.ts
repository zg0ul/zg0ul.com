// Validates an uploaded image by its bytes (not the client-sent type or name).
// SVG is intentionally not accepted: it can carry scripts.

const MAX_BYTES = 8 * 1024 * 1024;

const SIGNATURES: {
  mime: string;
  ext: string;
  match: (b: Uint8Array) => boolean;
}[] = [
  {
    mime: "image/jpeg",
    ext: "jpg",
    match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    mime: "image/png",
    ext: "png",
    match: (b) =>
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every(
        (v, i) => b[i] === v,
      ),
  },
  {
    mime: "image/gif",
    ext: "gif",
    match: (b) => ascii(b, 0, 6) === "GIF87a" || ascii(b, 0, 6) === "GIF89a",
  },
  {
    mime: "image/webp",
    ext: "webp",
    match: (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP",
  },
];

function ascii(b: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...b.subarray(start, end));
}

export type ImageUpload =
  | { ok: true; bytes: Uint8Array; mime: string; ext: string }
  | { ok: false; error: string; status: number };

export async function readImageUpload(
  form: FormData,
  field = "file",
): Promise<ImageUpload> {
  const file = form.get(field);
  if (!(file instanceof File))
    return { ok: false, error: "No file provided", status: 400 };
  if (file.size > MAX_BYTES)
    return { ok: false, error: "File too large (max 8 MB)", status: 413 };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = SIGNATURES.find((s) => s.match(bytes));
  if (!type) {
    return {
      ok: false,
      error: "Only JPEG, PNG, GIF and WebP images are allowed",
      status: 415,
    };
  }
  return { ok: true, bytes, mime: type.mime, ext: type.ext };
}
