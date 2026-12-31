import { createHash } from "node:crypto";
import { imageNames, imageUrl, isImageName } from "@/lib/case-studies";
import { iconNames } from "@/lib/links";
import { getProjects } from "@/lib/projects";
import { getLinks } from "@/lib/published-links";

// The dashboard stores the pictures. Keeping a copy of each answer here, and
// building the ones in use into the site, lets the pages work without it.
export const dynamic = "force-static";

export async function generateStaticParams() {
  const [projects, links] = await Promise.all([getProjects(), getLinks()]);
  const names = new Set([...imageNames(projects), ...iconNames(links)]);
  return [...names].map((name) => ({ name }));
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (!isImageName(name)) return new Response(null, { status: 404 });
  const picture = await fetch(imageUrl(name), {
    redirect: "error",
    signal: AbortSignal.timeout(20_000),
  });
  // Whatever is returned here is kept for good. Throwing keeps a missing or
  // damaged picture from being remembered, and stops a build that needs it.
  if (!picture.ok) throw new Error(`The dashboard answered ${picture.status}`);
  const bytes = Buffer.from(await picture.arrayBuffer());
  if (createHash("sha256").update(bytes).digest("hex") !== name.slice(0, 64))
    throw new Error("The picture does not match its name");
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/" + name.slice(65).replace("jpg", "jpeg"),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
