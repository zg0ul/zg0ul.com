import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  checkAdminAPIAuth,
  createUnauthorizedResponse,
} from "@/lib/admin-api-auth";
import { readImageUpload } from "@/lib/admin/upload";

// Featured/content image upload (admin only).
export async function POST(request: NextRequest) {
  if (!(await checkAdminAPIAuth())) return createUnauthorizedResponse();

  const image = await readImageUpload(await request.formData());
  if (!image.ok)
    return NextResponse.json({ error: image.error }, { status: image.status });

  const path = `content_images/${randomUUID()}.${image.ext}`;
  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from("project-images")
    .upload(path, image.bytes, {
      contentType: image.mime,
      cacheControl: "3600",
      upsert: false,
    });
  if (error) {
    console.error("Content image upload failed:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 },
    );
  }

  const { data } = supabase.storage.from("project-images").getPublicUrl(path);
  return NextResponse.json({ success: true, url: data.publicUrl });
}
