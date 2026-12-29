import { NextResponse } from "next/server";
import { publicCmsProjects } from "@/lib/projects";

export async function GET() {
  try {
    const data = (await publicCmsProjects()).filter((row) => row.featured);
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching featured projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch featured projects" },
      { status: 500 },
    );
  }
}
