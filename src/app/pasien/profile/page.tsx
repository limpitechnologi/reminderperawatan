import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession, verifyPassword } from "@/lib/auth";
import { PatientProfileClient } from "@/components/pasien/PatientProfileClient";

export default async function PasienProfilePage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const patient = await prisma.patient.findUnique({
    where: { id: session.patientId },
    include: {
      user: true,
      treatments: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          doctor: {
            select: {
              name: true,
              spesialisasi: true,
              klinik: true,
            },
          },
          visits: {
            select: {
              statusKehadiran: true,
            },
          },
        },
      },
    },
  });

  if (!patient) redirect("/login?role=patient");

  let accessPassword = patient.accessPassword;
  if (!accessPassword) {
    const isDefault = await verifyPassword("pasien123", patient.user.password);
    if (isDefault) accessPassword = "pasien123";
  }

  const latestTreatment = patient.treatments[0];
  const totalVisits = latestTreatment?.visits.length ?? 0;
  const completedVisits =
    latestTreatment?.visits.filter(
      (v) =>
        v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
        v.statusKehadiran === "HADIR_RESCHEDULE"
    ).length ?? 0;

  return (
    <PatientProfileClient
      patient={{
        noRekamMedis: patient.noRekamMedis,
        name: patient.user.name,
        phone: patient.user.phone,
        email: patient.user.email || "",
        tanggalLahir: patient.tanggalLahir.toISOString().split("T")[0],
        jenisKelamin: patient.jenisKelamin,
        pendidikan: patient.pendidikan || "",
        pekerjaan: patient.pekerjaan || "",
        joinedAt: patient.user.createdAt.toISOString(),
        accessPassword: accessPassword || null,
      }}
      clinicalSummary={
        latestTreatment
          ? {
              doctorName: latestTreatment.doctor?.name || null,
              doctorSpec: latestTreatment.doctor?.spesialisasi || null,
              clinicName: latestTreatment.doctor?.klinik || null,
              diagnosisPulpa: latestTreatment.diagnosisPulpa,
              nomorGigi: latestTreatment.nomorGigi,
              totalVisits,
              completedVisits,
            }
          : null
      }
    />
  );
}
