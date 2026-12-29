import { renderToBuffer } from "@react-pdf/renderer";
import { resumeDocument } from "./document";

export const dynamic = "force-static";

export async function GET() {
  const file = await renderToBuffer(resumeDocument());
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mohammad-Zgoul-Resume.pdf"',
    },
  });
}
