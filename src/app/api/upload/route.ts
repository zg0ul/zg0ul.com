import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  checkAdminAPIAuth,
  createUnauthorizedResponse,
} from "@/lib/admin-api-auth";
import { readImageUpload } from "@/lib/admin/upload";

// Project thumbnail upload (admin only).
export async function POST(request: NextRequest) {
  if (!(await checkAdminAPIAuth())) return createUnauthorizedResponse();

  const image = await readImageUpload(await request.formData());
  if (!image.ok)
    return NextResponse.json({ error: image.error }, { status: image.status });

  const path = `project-thumbnails/${randomUUID()}.${image.ext}`;
  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from("project-thumbnails")
    .upload(path, image.bytes, { contentType: image.mime, upsert: false });
  if (error) {
    console.error("Thumbnail upload failed:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 },
    );
  }

  const { data } = supabase.storage
    .from("project-thumbnails")
    .getPublicUrl(path);
  return NextResponse.json({ success: true, url: data.publicUrl });
}
