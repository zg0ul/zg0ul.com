import { NextResponse } from "next/server";
import { inLanguage } from "@/lib/case-studies";
import { projectYear, techName } from "@/lib/project-display";
import { getProjects } from "@/lib/projects";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    // Keep the city’s searchable cards in sync without serving articles or private columns.
    if (searchParams.get("view") === "city") {
      const ar = searchParams.get("lang") === "ar";
      // The city shows Arabic cards only where Arabic text was written.
      const shown = (await getProjects())
        .filter((project) => !ar || project.short_description_ar)
        .map((project) => inLanguage(project, ar));
      const cards = shown.map((project) => ({
        slug: project.slug,
        title: project.title,
        year: projectYear(project),
        stack: (project.technologies ?? []).map(techName),
        summary: project.short_description,
      }));
      return NextResponse.json(cards, {
        headers: { "Cache-Control": "no-store" },
      });
    }
    const category = searchParams.get("category") as string | null;
    const rows = (await getProjects()).toSorted((a, b) =>
      b.created_at.localeCompare(a.created_at),
    );
    const data =
      category && category !== "All"
        ? rows.filter((row) => row.categories?.includes(category))
        : rows;
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 },
    );
  }
}
