import { redirect } from "next/navigation";

// Case studies moved to the dashboard, so the old analytics are what is left.
export default function AdminPage() {
  redirect("/admin/analytics");
}
