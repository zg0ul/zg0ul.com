import { notFound } from "next/navigation";
export const metadata = { title: "الصفحة غير موجودة" };

export default function Missing() {
  notFound();
}
