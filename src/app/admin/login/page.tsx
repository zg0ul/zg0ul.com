import { redirect } from "next/navigation";
import { hasAdminSession } from "@/lib/admin-auth";
import AdminLoginForm from "@/components/admin/AdminLoginForm";

export default async function AdminLoginPage() {
  if (await hasAdminSession()) redirect("/admin");
  return (
    <main className="flex min-h-[80svh] items-center justify-center px-4 py-16">
      <AdminLoginForm />
    </main>
  );
}
