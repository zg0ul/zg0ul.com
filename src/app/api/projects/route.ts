import { NextResponse } from "next/server";
import { getProjects, projectYear, techName } from "@/lib/projects";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    // Keep the city’s searchable cards in sync without serving articles or private columns.
    if (searchParams.get("view") === "city") {
      // No Arabic project text exists yet, so there is nothing to send for it.
      const ar = searchParams.get("lang") === "ar";
      const cards = (ar ? [] : await getProjects()).map((project) => ({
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
