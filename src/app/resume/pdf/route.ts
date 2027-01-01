import identity from "@/content/identity.json";
import { SITE } from "@/lib/seo/project";
import { renderToBuffer } from "@react-pdf/renderer";
import { resumeDocument } from "./document";

export const dynamic = "force-static";

export async function GET() {
  const file = await renderToBuffer(resumeDocument());
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      Link: `<${SITE}${identity.pdf}>; rel="canonical"`,
      "Content-Disposition": 'attachment; filename="Mohammad-Zgoul-Resume.pdf"',
    },
  });
}
