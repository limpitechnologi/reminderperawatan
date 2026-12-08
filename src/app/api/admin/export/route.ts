import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getAllAdminQuizQuestions, resolveSubmittedAnswer } from "@/lib/quiz-store";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const fromDate = from ? new Date(`${from}T00:00:00`) : undefined;
  const toDate = to ? new Date(`${to}T23:59:59.999`) : undefined;

  const [visits, quizSubmissions, allQuizQuestions] = await Promise.all([
    prisma.visit.findMany({
      where:
        fromDate || toDate
          ? {
              jadwalKontrol: {
                ...(fromDate ? { gte: fromDate } : {}),
                ...(toDate ? { lte: toDate } : {}),
              },
            }
          : undefined,
      include: {
        treatment: {
          include: {
            patient: { include: { user: true } },
            quizSubmission: { select: { score: true, totalQuestions: true } },
          },
        },
      },
      orderBy: [{ treatmentId: "asc" }, { kunjunganKe: "asc" }],
    }),
    prisma.quizSubmission.findMany({
      where:
        fromDate || toDate
          ? {
              submittedAt: {
                ...(fromDate ? { gte: fromDate } : {}),
                ...(toDate ? { lte: toDate } : {}),
              },
            }
          : undefined,
      include: {
        patient: { include: { user: true } },
        treatment: {
          select: {
            nomorGigi: true,
            diagnosisPulpa: true,
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    }),
    getAllAdminQuizQuestions(),
  ]);

  const rows = visits.map((v) => ({
    No_RM: v.treatment.patient.noRekamMedis,
    Nama_Pasien: v.treatment.patient.user.name,
    Jenis_Kelamin: v.treatment.patient.jenisKelamin,
    Pendidikan: v.treatment.patient.pendidikan || "-",
    Pekerjaan: v.treatment.patient.pekerjaan || "-",
    Nomor_Gigi: v.treatment.nomorGigi,
    Diagnosis_Pulpa: v.treatment.diagnosisPulpa,
    Diagnosis_Apikal: v.treatment.diagnosisApikal,
    Kode_ICD: v.treatment.kodeIcd,
    Kunjungan_Ke: v.kunjunganKe,
    Total_Rencana_Kunjungan: v.treatment.jumlahKunjungan,
    Jadwal_Kontrol: v.jadwalKontrol.toISOString().split("T")[0],
    Tanggal_Hadir: v.tanggalHadir ? v.tanggalHadir.toISOString().split("T")[0] : "-",
    Fokus_Perawatan: v.fokusPerawatan,
    Status_Kehadiran: v.statusKehadiran,
    Jumlah_Reschedule: v.jumlahReschedule,
    Status_Perawatan: v.treatment.status,
    Status_Kuis: v.treatment.quizSubmission ? "Sudah" : "Belum",
    Skor_Kuis: v.treatment.quizSubmission
      ? `${v.treatment.quizSubmission.score}/${v.treatment.quizSubmission.totalQuestions}`
      : "-",
    Catatan_Klinis: v.catatanKlinis || "-",
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Rekap_Kepatuhan_PSA");

  if (format === "csv") {
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rekap-kepatuhan-psa.csv"',
      },
    });
  }

  const quizRows = quizSubmissions.map((qs) => {
    const ans = (qs.answers ?? {}) as Record<string, string>;
    const perQuestion: Record<string, string> = {};
    allQuizQuestions.forEach((q, idx) => {
      perQuestion[`Q${idx + 1}`] = resolveSubmittedAnswer(ans, q) || "-";
    });
    return {
      No_RM: qs.patient.noRekamMedis,
      Nama_Pasien: qs.patient.user.name,
      Nomor_Gigi: qs.treatment.nomorGigi,
      Diagnosis_Pulpa: qs.treatment.diagnosisPulpa,
      Skor_Benar: qs.score,
      Total_Soal: qs.totalQuestions,
      Persentase_Nilai: Math.round((qs.score / qs.totalQuestions) * 100),
      Waktu_Isi: qs.submittedAt.toISOString(),
      ...perQuestion,
    };
  });
  const quizSheet = XLSX.utils.json_to_sheet(quizRows);
  XLSX.utils.book_append_sheet(workbook, quizSheet, "Hasil_Kuis_Pasien");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="rekap-kepatuhan-psa.xlsx"',
    },
  });
}
