import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PatientQuizClient } from "@/components/pasien/PatientQuizClient";
import { QUIZ_SUBTITLE, QUIZ_TITLE } from "@/lib/quiz";
import { getActivePublicQuizQuestions } from "@/lib/quiz-store";
import { ArrowLeft, CalendarCheck, ClipboardCheck, Lock } from "lucide-react";

export default async function PasienQuizPage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const [treatment, questions] = await Promise.all([
    prisma.treatment.findFirst({
      where: { patientId: session.patientId },
      orderBy: { createdAt: "desc" },
      include: {
        doctor: { select: { name: true } },
        visits: { select: { statusKehadiran: true } },
        quizSubmission: true,
      },
    }),
    getActivePublicQuizQuestions(),
  ]);

  if (!treatment) {
    return (
      <div className="w-full space-y-6">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/pasien/dashboard"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
              {QUIZ_TITLE}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{QUIZ_SUBTITLE}</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-8 sm:p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center mx-auto">
            <ClipboardCheck className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-extrabold text-blue-950">Belum Ada Rencana Perawatan</h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Kuis pemahaman tersedia setelah rangkaian kunjungan kontrol Perawatan Saluran Akar (PSA)
            Anda selesai dilakukan.
          </p>
          <Link
            href="/pasien/dashboard"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-700 transition mt-2"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const totalVisits = treatment.visits.length;
  const completedVisits = treatment.visits.filter(
    (v) =>
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE"
  ).length;
  const isCompleted =
    treatment.status === "COMPLETED" ||
    (totalVisits > 0 && completedVisits === totalVisits);

  if (!isCompleted) {
    return (
      <div className="w-full space-y-6">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/pasien/dashboard"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
              {QUIZ_TITLE}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{QUIZ_SUBTITLE}</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-sky-50 border border-sky-100 text-blue-600 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="text-lg sm:text-xl font-extrabold text-blue-950">
              Kuis Terbuka Setelah Kunjungan Selesai
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Evaluasi pemahaman ini diberikan setelah seluruh rangkaian kunjungan kontrol Anda
              selesai diverifikasi oleh Dokter Sp.KG.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-xs font-bold text-blue-800">
            <CalendarCheck className="w-4 h-4 text-blue-600 shrink-0" />
            Progres Saat Ini: {completedVisits} dari {totalVisits} Kunjungan Selesai
          </div>

          <div className="pt-2">
            <Link
              href="/pasien/visits"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              Lihat Jadwal Kunjungan
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <PatientQuizClient
      questions={questions}
      treatmentInfo={{
        diagnosisPulpa: treatment.diagnosisPulpa,
        nomorGigi: treatment.nomorGigi,
        doctorName: treatment.doctor.name,
      }}
      existingSubmission={
        treatment.quizSubmission
          ? {
              id: treatment.quizSubmission.id,
              score: treatment.quizSubmission.score,
              totalQuestions: treatment.quizSubmission.totalQuestions,
              submittedAt: treatment.quizSubmission.submittedAt.toISOString(),
              answers: treatment.quizSubmission.answers as Record<string, string>,
            }
          : null
      }
    />
  );
}
