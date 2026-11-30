import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DoctorsManagerClient } from "@/components/admin/DoctorsManagerClient";

export default async function AdminDoctorsPage() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    redirect("/login?role=doctor");
  }

  const doctors = await prisma.user.findMany({
    where: { role: "DOCTOR" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      spesialisasi: true,
      noStr: true,
      klinik: true,
      createdAt: true,
      _count: { select: { treatments: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <DoctorsManagerClient
      currentDoctorId={session.userId}
      doctors={doctors.map((d) => ({
        id: d.id,
        name: d.name,
        email: d.email,
        phone: d.phone,
        spesialisasi: d.spesialisasi,
        noStr: d.noStr,
        klinik: d.klinik,
        createdAt: d.createdAt.toISOString(),
        treatmentCount: d._count.treatments,
      }))}
    />
  );
}
