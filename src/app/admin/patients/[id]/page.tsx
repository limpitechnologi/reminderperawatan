import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PatientDetailClient } from "@/components/admin/PatientDetailClient";

export default async function AdminPatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patientId = Number(id);
  if (Number.isNaN(patientId)) notFound();

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      treatments: {
        orderBy: { createdAt: "desc" },
        include: {
          visits: { orderBy: { kunjunganKe: "asc" } },
        },
      },
      activityLogs: {
        orderBy: { waktuAkses: "desc" },
        take: 20,
      },
    },
  });

  if (!patient) notFound();

  const serialized = {
    id: patient.id,
    noRekamMedis: patient.noRekamMedis,
    tanggalLahir: patient.tanggalLahir.toISOString(),
    jenisKelamin: patient.jenisKelamin,
    pendidikan: patient.pendidikan,
    pekerjaan: patient.pekerjaan,
    qrToken: patient.qrToken,
    user: patient.user,
    treatments: patient.treatments.map((t) => ({
      id: t.id,
      nomorGigi: t.nomorGigi,
      diagnosisPulpa: t.diagnosisPulpa,
      diagnosisApikal: t.diagnosisApikal,
      kodeIcd: t.kodeIcd,
      jumlahKunjungan: t.jumlahKunjungan,
      status: t.status,
      catatanKlinis: t.catatanKlinis,
      visits: t.visits.map((v) => ({
        id: v.id,
        kunjunganKe: v.kunjunganKe,
        jadwalKontrol: v.jadwalKontrol.toISOString(),
        tanggalHadir: v.tanggalHadir ? v.tanggalHadir.toISOString() : null,
        fokusPerawatan: v.fokusPerawatan,
        statusKehadiran: v.statusKehadiran,
        jumlahReschedule: v.jumlahReschedule,
        catatanKlinis: v.catatanKlinis,
      })),
    })),
    activityLogs: patient.activityLogs.map((l) => ({
      id: l.id,
      jenisAktivitas: l.jenisAktivitas,
      waktuAkses: l.waktuAkses.toISOString(),
    })),
  };

  return <PatientDetailClient patient={serialized} />;
}
