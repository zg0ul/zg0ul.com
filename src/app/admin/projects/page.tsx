import { createAdminClient } from "@/lib/supabase/admin";
import Link from "next/link";
import { AdminProjectTable } from "@/components/admin/ProjectTable";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkAdminAuth } from "@/lib/admin-auth";

export const metadata = {
  title: "Projects Management - Admin",
  description: "Manage your portfolio projects",
};

export const dynamic = "force-dynamic";

async function AdminProjectsPage() {
  await checkAdminAuth();

  const adminClient = createAdminClient();
  const { data: projects, error } = await adminClient
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching projects:", error);
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/admin">
              <Button
                variant="ghost"
                size="sm"
                className="text-foreground hover:bg-navy-700/50"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-foreground text-4xl font-bold tracking-[-0.04em]">
                Projects Management
              </h1>
              <p className="text-navy-200 mt-1">
                Create, edit, and manage your portfolio projects
              </p>
            </div>

            <Link href="/admin/projects/editor">
              <Button className="bg-neon hover:bg-neon/90 text-background">
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            </Link>
          </div>
        </div>

        {/* Projects Table */}
        <div className="bg-navy-800/50 border-navy-600 rounded-xl border shadow-lg backdrop-blur-sm">
          <AdminProjectTable projects={projects || []} />
        </div>
      </div>
    </main>
  );
}

export default AdminProjectsPage;
