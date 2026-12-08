import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  AlertCircle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Stethoscope,
} from "lucide-react";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  HADIR_TEPAT_WAKTU: { label: "Hadir Tepat Waktu", cls: "bg-emerald-100 text-emerald-700" },
  HADIR_RESCHEDULE: { label: "Hadir (Reschedule)", cls: "bg-teal-100 text-teal-700" },
  RESCHEDULE: { label: "Reschedule", cls: "bg-amber-100 text-amber-700" },
  NO_SHOW: { label: "Tidak Hadir", cls: "bg-rose-100 text-rose-700" },
  TERJADWAL: { label: "Terjadwal", cls: "bg-blue-100 text-blue-700" },
};

function computeDaysUntil(target: Date): number {
  return Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default async function PasienVisitsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const { filter = "all" } = await searchParams;

  const treatment = await prisma.treatment.findFirst({
    where: { patientId: session.patientId },
    orderBy: { createdAt: "desc" },
    include: {
      doctor: { select: { name: true, klinik: true, spesialisasi: true } },
      visits: { orderBy: { kunjunganKe: "asc" } },
      quizSubmission: {
        select: {
          id: true,
          score: true,
          totalQuestions: true,
        },
      },
    },
  });

  const visits = treatment?.visits || [];
  const completedCount = visits.filter(
    (v) =>
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE"
  ).length;
  const upcomingCount = visits.filter(
    (v) => v.statusKehadiran === "TERJADWAL" || v.statusKehadiran === "RESCHEDULE"
  ).length;
  const pct = visits.length > 0 ? Math.round((completedCount / visits.length) * 100) : 0;

  const filteredVisits = visits.filter((v) => {
    const isDone =
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE";
    if (filter === "completed") return isDone;
    if (filter === "upcoming") return !isDone;
    return true;
  });

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            Kunjungan Kontrol
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Timeline lengkap jadwal kontrol Perawatan Saluran Akar (PSA) dan pengajuan reschedule.
          </p>
        </div>
      </div>

      {!treatment ? (
        <div className="bg-white rounded-3xl p-12 text-center text-slate-500 border border-blue-100 shadow-sm">
          <Calendar className="w-11 h-11 text-blue-200 mx-auto mb-3" />
          <p className="font-bold text-slate-700 text-base">
            Belum ada jadwal kunjungan yang ditetapkan dokter.
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Jadwal kontrol bertahap akan tampil di sini setelah Dokter Sp.KG menyusun rencana perawatan PSA Anda.
          </p>
        </div>
      ) : (
        <>
          {/* Clinical Treatment Banner */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
            <div className="p-5 sm:p-7 bg-gradient-to-r from-blue-600 via-blue-700 to-sky-600 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-100 bg-white/15 backdrop-blur px-3 py-1 rounded-full max-w-full">
                  <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {treatment.doctor.name}
                    {treatment.doctor.klinik ? ` • ${treatment.doctor.klinik}` : ""}
                  </span>
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white pt-1">
                  {treatment.diagnosisPulpa} — Gigi {treatment.nomorGigi}
                </h2>
                <p className="text-xs sm:text-sm text-sky-100">
                  {treatment.diagnosisApikal} ({treatment.kodeIcd})
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full lg:w-auto">
                <div className="px-2 sm:px-4 py-2.5 rounded-2xl bg-white/15 border border-white/15 text-center min-w-0">
                  <p className="text-lg sm:text-xl font-extrabold text-white leading-none">{pct}%</p>
                  <p className="text-[10px] sm:text-[11px] text-sky-100 font-medium mt-1 truncate">Progres</p>
                </div>
                <div className="px-2 sm:px-4 py-2.5 rounded-2xl bg-white/15 border border-white/15 text-center min-w-0">
                  <p className="text-lg sm:text-xl font-extrabold text-emerald-200 leading-none">
                    {completedCount}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-sky-100 font-medium mt-1 truncate">Selesai</p>
                </div>
                <div className="px-2 sm:px-4 py-2.5 rounded-2xl bg-white/15 border border-white/15 text-center min-w-0">
                  <p className="text-lg sm:text-xl font-extrabold text-yellow-200 leading-none">
                    {upcomingCount}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-sky-100 font-medium mt-1 truncate">Terjadwal</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-sky-50/40 flex flex-wrap items-center justify-between gap-4 border-t border-blue-50">
              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <div className="flex-1 h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-blue-950 whitespace-nowrap">
                  {completedCount}/{visits.length} Kunjungan
                </span>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: `Semua (${visits.length})` },
                  { key: "upcoming", label: `Akan Datang (${upcomingCount})` },
                  { key: "completed", label: `Selesai (${completedCount})` },
                ].map((tab) => (
                  <Link
                    key={tab.key}
                    href={`/pasien/visits?filter=${tab.key}`}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      filter === tab.key
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-white border border-blue-100 text-slate-600 hover:bg-blue-50"
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Quiz CTA Banner when all visits completed */}
          {(treatment.status === "COMPLETED" ||
            (visits.length > 0 && completedCount === visits.length)) && (
            <div
              className={`rounded-3xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
                treatment.quizSubmission
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-gradient-to-r from-blue-600 via-blue-700 to-sky-600 border-blue-500 text-white"
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    treatment.quizSubmission
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-white/15 text-white"
                  }`}
                >
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3
                    className={`text-sm sm:text-base font-extrabold ${
                      treatment.quizSubmission ? "text-emerald-950" : "text-white"
                    }`}
                  >
                    {treatment.quizSubmission
                      ? `Kuis Pemahaman Selesai — Skor ${treatment.quizSubmission.score}/${treatment.quizSubmission.totalQuestions}`
                      : "Seluruh Kunjungan Selesai! Lanjutkan ke Kuis Pemahaman PSA"}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-0.5 leading-relaxed ${
                      treatment.quizSubmission ? "text-emerald-800/80" : "text-sky-100"
                    }`}
                  >
                    {treatment.quizSubmission
                      ? "Evaluasi pemahaman akhir rangkaian perawatan saluran akar Anda sudah tersimpan."
                      : "Bantu tim klinik mengevaluasi pemahaman Anda dengan menjawab 10 pertanyaan singkat."}
                  </p>
                </div>
              </div>

              <Link
                href="/pasien/quiz"
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shrink-0 transition ${
                  treatment.quizSubmission
                    ? "bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                    : "bg-white text-blue-700 hover:bg-sky-50 shadow-sm"
                }`}
              >
                {treatment.quizSubmission ? "Lihat Hasil Kuis" : "Mulai Kuis Sekarang"}
                <ChevronRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          )}

          {/* Visit Timeline */}
          {filteredVisits.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center text-slate-500 border border-blue-100 shadow-sm">
              <Clock className="w-8 h-8 text-blue-200 mx-auto mb-2" />
              <p className="text-sm font-medium">Tidak ada kunjungan pada kategori ini.</p>
            </div>
          ) : (
            <div className="relative space-y-4">
              {filteredVisits.map((v) => {
                const isDone =
                  v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                  v.statusKehadiran === "HADIR_RESCHEDULE";
                const isNoShow = v.statusKehadiran === "NO_SHOW";
                const isReschedule = v.statusKehadiran === "RESCHEDULE";
                const st = STATUS_BADGE[v.statusKehadiran] || {
                  label: v.statusKehadiran.replace(/_/g, " "),
                  cls: "bg-slate-100 text-slate-700",
                };
                const days = computeDaysUntil(v.jadwalKontrol);

                return (
                  <Link
                    key={v.id}
                    href={`/pasien/visits/${v.id}`}
                    className="group bg-white rounded-2xl border border-blue-100 p-5 sm:p-6 shadow-sm hover:border-blue-300 hover:shadow-md transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                          isDone
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : isNoShow
                              ? "bg-rose-50 text-rose-600 border border-rose-200"
                              : isReschedule
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-6 h-6" />
                        ) : isNoShow ? (
                          <AlertCircle className="w-6 h-6" />
                        ) : isReschedule ? (
                          <CalendarClock className="w-6 h-6" />
                        ) : (
                          <span>{v.kunjunganKe}</span>
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-extrabold text-blue-950 text-base group-hover:text-blue-600 transition">
                            Kontrol ke-{v.kunjunganKe}: {v.fokusPerawatan}
                          </p>
                          {!isDone && !isNoShow && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-sky-50 text-sky-700">
                              {days === 0
                                ? "Hari ini"
                                : days > 0
                                  ? `${days} hari lagi`
                                  : "Terlewat"}
                            </span>
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                          <span className="min-w-0">
                            {v.jadwalKontrol.toLocaleString("id-ID", {
                              dateStyle: "full",
                              timeStyle: "short",
                            })}{" "}
                            WIB
                          </span>
                        </p>
                        {v.catatanKlinis && (
                          <p className="text-xs text-slate-500 line-clamp-1 pt-0.5">
                            Catatan: {v.catatanKlinis}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${st.cls}`}
                      >
                        {st.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
                        Detail
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
