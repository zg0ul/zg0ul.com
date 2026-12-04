import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "About Mohammad Zgoul: from the database to the pixel.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "About",
    title: "From the database to the pixel.",
    line: "Full-stack engineer in Amman. Experience, awards, education and the tools I reach for.",
    seed: 23,
  });
}
