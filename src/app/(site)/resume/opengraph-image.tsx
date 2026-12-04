import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "Résumé of Mohammad Zgoul, full-stack engineer.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Résumé",
    title: "Mohammad Zgoul.",
    line: "Full-stack engineer at Goldentik. Next.js, NestJS, PostgreSQL and Flutter.",
    seed: 37,
  });
}
