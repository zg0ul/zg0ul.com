import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
