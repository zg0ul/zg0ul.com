import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "Projects by Mohammad Zgoul: web platforms, mobile apps, AI tools and hardware.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Projects",
    title: "Things I’ve built.",
    line: "Web platforms, mobile apps, AI tools and hardware, with the story behind each one.",
    seed: 11,
  });
}
