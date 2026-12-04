import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "Mohammad Zgoul. Full-stack engineer. I build web platforms, mobile apps and the AI inside them.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    title: "Mohammad Zgoul.",
    line: "Full-stack engineer. I build web platforms, mobile apps and the AI inside them.",
    seed: 0,
  });
}
