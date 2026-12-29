import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { PROJECTS_TAG } from "@/lib/projects";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProjectType } from "@/types/project";
import { validProjectSlug, hasProjectText } from "@/lib/project-slug";
import {
  checkAdminAPIAuth,
  createUnauthorizedResponse,
} from "@/lib/admin-api-auth";

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication first
    if (!(await checkAdminAPIAuth())) {
      return createUnauthorizedResponse();
    }
    // Parse the project data from the request
    const projectData: ProjectType = await request.json();

    // Validate required fields
    if (
      !hasProjectText(projectData.title) ||
      !validProjectSlug(projectData.slug) ||
      !hasProjectText(projectData.short_description) ||
      !Array.isArray(projectData.technologies) ||
      projectData.technologies.length === 0
    ) {
      return NextResponse.json(
        {
          error: "Missing required fields",
        },
        { status: 400 },
      );
    }

    // Use admin client to bypass RLS
    const supabase = createAdminClient();

    // Insert the project into the database
    const { data, error } = await supabase
      .from("projects")
      .insert(projectData)
      .select()
      .single();

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json(
        {
          error: `Failed to create project: ${error.message}`,
        },
        { status: 500 },
      );
    }

    // Public pages and their Supabase data are cached: expire both so the new project shows immediately.
    revalidateTag(PROJECTS_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return NextResponse.json({
      success: true,
      message: "Project created successfully",
      project: data,
    });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      {
        error: "Failed to create project",
      },
      { status: 500 },
    );
  }
}
