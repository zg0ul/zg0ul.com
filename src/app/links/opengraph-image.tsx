import { ogCard, OG_SIZE } from "@/lib/og/card";

export const alt = "Links to Mohammad Zgoul's apps, games and social profiles.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "Links",
    title: "Mohammad Zgoul.",
    line: "My apps and games, my work, and where to find me.",
    seed: 53,
  });
}
