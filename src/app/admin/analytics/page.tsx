import { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import { checkAdminAuth } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: "Analytics - Admin Dashboard",
  description: "Portfolio analytics and visitor insights",
};

export default async function AnalyticsPage() {
  await checkAdminAuth();

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-neon/20 border-neon/30 rounded-full border p-3">
              <BarChart3 className="text-neon h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-foreground text-4xl font-bold tracking-[-0.04em]">
                Analytics
              </h1>
              <p className="text-navy-200 mt-1">
                Track visitor behavior and portfolio performance
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Dashboard */}
        <AnalyticsDashboard />
      </div>
    </main>
  );
}
