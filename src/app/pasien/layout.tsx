import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PasienShell } from "@/components/pasien/PasienShell";

export default async function PasienLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT") {
    redirect("/login?role=patient");
  }

  return <PasienShell patientName={session.name}>{children}</PasienShell>;
}
