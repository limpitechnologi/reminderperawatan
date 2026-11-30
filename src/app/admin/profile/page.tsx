import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { DoctorProfileClient } from "@/components/admin/DoctorProfileClient";

export default async function AdminProfilePage() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    redirect("/login?role=doctor");
  }

  const [doctor, totalTreatments, activeTreatments, completedTreatments] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        spesialisasi: true,
        noStr: true,
        klinik: true,
        alamatKlinik: true,
        jamPraktik: true,
        bio: true,
        createdAt: true,
      },
    }),
    prisma.treatment.count({ where: { doctorId: session.userId } }),
    prisma.treatment.count({ where: { doctorId: session.userId, status: "ON_PROGRESS" } }),
    prisma.treatment.count({ where: { doctorId: session.userId, status: "COMPLETED" } }),
  ]);

  if (!doctor) {
    redirect("/login?role=doctor");
  }

  return (
    <DoctorProfileClient
      doctor={{
        id: doctor.id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        spesialisasi: doctor.spesialisasi || "",
        noStr: doctor.noStr || "",
        klinik: doctor.klinik || "",
        alamatKlinik: doctor.alamatKlinik || "",
        jamPraktik: doctor.jamPraktik || "",
        bio: doctor.bio || "",
        createdAt: doctor.createdAt.toISOString(),
      }}
      stats={{
        totalTreatments,
        activeTreatments,
        completedTreatments,
      }}
    />
  );
}
