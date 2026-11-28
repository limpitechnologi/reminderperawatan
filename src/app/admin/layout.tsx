import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    redirect("/login?role=doctor");
  }

  return <AdminShell doctorName={session.name}>{children}</AdminShell>;
}
