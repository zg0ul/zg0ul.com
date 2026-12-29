import { ogCard } from "@/lib/og/card";
export const dynamic = "force-static";
export function GET() {
  return ogCard({
    title: "Mohammad Zgoul.",
    line: "Full-stack engineer. I build web platforms, mobile apps and the AI inside them.",
    seed: 0,
  });
}
