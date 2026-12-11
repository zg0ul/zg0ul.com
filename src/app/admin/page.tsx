import { createAdminClient } from "@/lib/supabase/admin";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { checkAdminAuth } from "@/lib/admin-auth";

export const metadata = {
  title: "Admin Dashboard - zg0ul",
  description: "Portfolio management dashboard",
};

async function AdminPage() {
  await checkAdminAuth();
  const adminClient = createAdminClient();

  const [projects, featured, recent, categories] = await Promise.all([
    adminClient.from("projects").select("*", { count: "exact", head: true }),
    adminClient
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("featured", true),
    adminClient
      .from("projects")
      .select("id, title, created_at, categories, featured")
      .order("created_at", { ascending: false })
      .limit(5),
    adminClient.from("projects").select("categories"),
  ]);

  // Say so when the numbers couldn't be read, instead of showing zeros.
  const failed = [projects, featured, recent, categories].find((r) => r.error);
  if (failed?.error) {
    console.error("Error fetching dashboard data:", failed.error);
    return (
      <div className="py-12 text-center">
        <p className="text-foreground text-lg font-medium">
          Couldn&apos;t load the dashboard
        </p>
        <p className="text-navy-300 mt-2 text-sm">
          The project database didn&apos;t answer. Reload to try again.
        </p>
      </div>
    );
  }

  // Count categories (each project can have multiple)
  const categoryStats = (categories.data ?? []).reduce(
    (acc, project) => {
      const list: string[] = project.categories || [];
      list.forEach((cat) => {
        acc[cat] = (acc[cat] || 0) + 1;
      });
      return acc;
    },
    {} as Record<string, number>,
  );

  const dashboardData = {
    stats: {
      totalProjects: projects.count ?? 0,
      featuredProjects: featured.count ?? 0,
      categories: Object.keys(categoryStats).length,
      lastUpdated: new Date().toISOString(),
    },
    recentProjects: recent.data ?? [],
    categoryStats,
  };

  return <AdminDashboard data={dashboardData} />;
}

export default AdminPage;
