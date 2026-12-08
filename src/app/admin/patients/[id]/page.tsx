import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { getAllAdminQuizQuestions } from "@/lib/quiz-store";
import { PatientDetailClient } from "@/components/admin/PatientDetailClient";

export default async function AdminPatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const patientId = Number(id);
  if (Number.isNaN(patientId)) notFound();

  const [patient, quizQuestions] = await Promise.all([
    prisma.patient.findUnique({
      where: { id: patientId },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, password: true } },
        treatments: {
          orderBy: { createdAt: "desc" },
          include: {
            visits: { orderBy: { kunjunganKe: "asc" } },
            quizSubmission: true,
          },
        },
        activityLogs: {
          orderBy: { waktuAkses: "desc" },
          take: 20,
        },
      },
    }),
    getAllAdminQuizQuestions(),
  ]);

  if (!patient) notFound();

  let accessPassword = patient.accessPassword;
  if (!accessPassword) {
    const isDefault = await verifyPassword("pasien123", patient.user.password);
    if (isDefault) accessPassword = "pasien123";
  }

  const serialized = {
    id: patient.id,
    noRekamMedis: patient.noRekamMedis,
    tanggalLahir: patient.tanggalLahir.toISOString(),
    jenisKelamin: patient.jenisKelamin,
    pendidikan: patient.pendidikan,
    pekerjaan: patient.pekerjaan,
    qrToken: patient.qrToken,
    accessPassword: accessPassword || null,
    user: {
      id: patient.user.id,
      name: patient.user.name,
      email: patient.user.email,
      phone: patient.user.phone,
    },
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
      quizSubmission: t.quizSubmission
        ? {
            id: t.quizSubmission.id,
            score: t.quizSubmission.score,
            totalQuestions: t.quizSubmission.totalQuestions,
            submittedAt: t.quizSubmission.submittedAt.toISOString(),
            answers: t.quizSubmission.answers as Record<string, string>,
          }
        : null,
    })),
    activityLogs: patient.activityLogs.map((l) => ({
      id: l.id,
      jenisAktivitas: l.jenisAktivitas,
      waktuAkses: l.waktuAkses.toISOString(),
    })),
  };

  return <PatientDetailClient patient={serialized} quizQuestions={quizQuestions} />;
}
