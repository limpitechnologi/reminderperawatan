import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  HeartHandshake,
  MapPin,
  PlayCircle,
  Sparkles,
  Stethoscope,
} from "lucide-react";

function computeDaysUntil(target: Date): number {
  return Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default async function PasienDashboardPage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const [patient, educations, latestReminder] = await Promise.all([
    prisma.patient.findUnique({
      where: { id: session.patientId },
      include: {
        user: true,
        treatments: {
          orderBy: { createdAt: "desc" },
          include: {
            doctor: {
              select: {
                name: true,
                spesialisasi: true,
                klinik: true,
                jamPraktik: true,
                alamatKlinik: true,
              },
            },
            visits: { orderBy: { kunjunganKe: "asc" } },
            quizSubmission: {
              select: {
                id: true,
                score: true,
                totalQuestions: true,
                submittedAt: true,
              },
            },
          },
        },
      },
    }),
    prisma.education.findMany({ take: 2, orderBy: { id: "asc" } }),
    prisma.reminder.findFirst({
      where: {
        visit: { treatment: { patientId: session.patientId } },
      },
      include: { visit: true },
      orderBy: { waktuKirim: "desc" },
    }),
  ]);

  if (!patient) redirect("/login?role=patient");

  const treatment = patient.treatments[0];
  const visits = treatment?.visits || [];
  const completedCount = visits.filter(
    (v) =>
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE"
  ).length;
  const progressPct = visits.length > 0 ? Math.round((completedCount / visits.length) * 100) : 0;

  const nextVisit = visits.find(
    (v) => v.statusKehadiran === "TERJADWAL" || v.statusKehadiran === "RESCHEDULE"
  );

  const daysUntilNext = nextVisit ? computeDaysUntil(nextVisit.jadwalKontrol) : null;
  const isTreatmentCompleted =
    Boolean(treatment) &&
    (treatment.status === "COMPLETED" ||
      (visits.length > 0 && completedCount === visits.length));
  const quizSubmission = treatment?.quizSubmission ?? null;

  return (
    <div className="w-full space-y-6">
      {/* Greeting Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-sky-600 rounded-3xl p-6 sm:p-8 text-white shadow-lg shadow-blue-900/10">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2.5 max-w-2xl min-w-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold text-sky-100">
              <Sparkles className="w-3.5 h-3.5 text-yellow-200 shrink-0" />
              Pendamping Perawatan Saluran Akar (PSA)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Halo, {patient.user.name.split(" ")[0]}!
            </h1>
            <p className="text-sky-100 text-sm sm:text-base leading-relaxed">
              Pantau jadwal kontrol dokter, catatan klinis, pengingat otomatis, serta panduan perawatan gigi Anda di satu tempat.
            </p>
          </div>

          <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-2xl p-4 sm:p-5 text-left w-full sm:w-auto sm:min-w-[220px] min-w-0 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-100">
              No. Rekam Medis
            </p>
            <p className="font-mono font-extrabold text-base text-white">{patient.noRekamMedis}</p>
            {treatment && (
              <p className="text-xs text-sky-100 flex items-center gap-1.5 pt-1 border-t border-white/15 min-w-0">
                <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{treatment.doctor.name}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 4 Compact Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
              Progres PSA
            </p>
            <p className="text-xl sm:text-2xl font-extrabold text-blue-600 mt-1">{progressPct}%</p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {completedCount} dari {visits.length} kunjungan
            </p>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
              Kontrol Berikut
            </p>
            <p className="text-base sm:text-xl font-extrabold text-blue-950 mt-1 truncate">
              {nextVisit
                ? nextVisit.jadwalKontrol.toLocaleDateString("id-ID", {
                    day: "2-digit",
                    month: "short",
                  })
                : treatment
                  ? "Selesai"
                  : "-"}
            </p>
            <p className="text-[11px] text-sky-700 font-semibold mt-0.5 truncate">
              {nextVisit && daysUntilNext !== null
                ? daysUntilNext === 0
                  ? "Hari ini"
                  : daysUntilNext > 0
                    ? `${daysUntilNext} hari lagi`
                    : "Melewati jadwal"
                : "Tidak ada antrean"}
            </p>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
              Gigi Dirawat
            </p>
            <p className="text-base sm:text-xl font-extrabold text-blue-950 mt-1 truncate">
              {treatment ? `Gigi ${treatment.nomorGigi}` : "-"}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {treatment ? treatment.kodeIcd : "Belum ditentukan"}
            </p>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-blue-100 shadow-sm flex items-center justify-between gap-2 sm:gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
              Status Terapi
            </p>
            <p className="text-base sm:text-xl font-extrabold text-emerald-600 mt-1 truncate">
              {treatment?.status === "COMPLETED"
                ? "Selesai"
                : treatment
                  ? "Berjalan"
                  : "Menunggu"}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
              {treatment ? "Dalam pantauan Sp.KG" : "Hubungi klinik"}
            </p>
          </div>
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
      </div>

      {/* Main 12-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 min-w-0 space-y-6">
          {/* Progres Perawatan */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-blue-950">Progres Perawatan Anda</h2>
                {treatment && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Diagnosis: <strong className="text-slate-700">{treatment.diagnosisPulpa}</strong> •{" "}
                    {treatment.diagnosisApikal}
                  </p>
                )}
              </div>
              <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700">
                {completedCount}/{visits.length} Kunjungan ({progressPct}%)
              </span>
            </div>

            {treatment ? (
              <>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {visits.map((v) => {
                    const isDone =
                      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                      v.statusKehadiran === "HADIR_RESCHEDULE";
                    const isReschedule = v.statusKehadiran === "RESCHEDULE";
                    const isNoShow = v.statusKehadiran === "NO_SHOW";
                    return (
                      <Link
                        key={v.id}
                        href={`/pasien/visits/${v.id}`}
                        className={`p-3.5 rounded-2xl border text-center space-y-1.5 transition hover:shadow-sm ${
                          isDone
                            ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                            : isReschedule
                              ? "bg-amber-50/80 border-amber-200 text-amber-900"
                              : isNoShow
                                ? "bg-rose-50/80 border-rose-200 text-rose-900"
                                : "bg-sky-50/60 border-sky-100 text-slate-700 hover:border-blue-300"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 mx-auto ${
                            isDone
                              ? "text-emerald-600"
                              : isReschedule
                                ? "text-amber-500"
                                : isNoShow
                                  ? "text-rose-400"
                                  : "text-slate-300"
                          }`}
                        />
                        <p className="text-xs font-extrabold">Kontrol {v.kunjunganKe}</p>
                        <p className="text-[11px] font-medium opacity-80">
                          {v.jadwalKontrol.toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 text-sm text-slate-500">
                Belum ada rencana perawatan aktif dari dokter. Hubungi klinik untuk penjadwalan kontrol awal Anda.
              </div>
            )}
          </div>

          {/* Kunjungan Kontrol Berikutnya */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-blue-950">
                Kunjungan Kontrol Berikutnya
              </h2>
              {nextVisit && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold shrink-0 whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  {daysUntilNext !== null && daysUntilNext >= 0
                    ? daysUntilNext === 0
                      ? "Hari ini"
                      : `${daysUntilNext} hari lagi`
                    : "Jadwal terlewat"}
                </span>
              )}
            </div>

            {nextVisit ? (
              <div className="grid sm:grid-cols-2 gap-4 items-stretch">
                <div className="p-5 rounded-2xl bg-blue-50/80 border border-blue-200/70 flex flex-col justify-between space-y-4 min-w-0">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-start gap-2 text-blue-700 font-bold text-xs uppercase tracking-wider">
                      <Calendar className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="min-w-0">
                        Kontrol ke-{nextVisit.kunjunganKe} • {nextVisit.fokusPerawatan}
                      </span>
                    </div>
                    <p className="text-xl font-extrabold text-blue-950">
                      {nextVisit.jadwalKontrol.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                    <p className="text-xs font-semibold text-blue-700">
                      Pukul{" "}
                      {nextVisit.jadwalKontrol.toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      WIB
                    </p>
                  </div>

                  <Link
                    href={`/pasien/visits/${nextVisit.id}`}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
                  >
                    Lihat Detail &amp; Reschedule
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="p-5 rounded-2xl bg-rose-50/80 border border-rose-200/80 flex flex-col justify-center space-y-2">
                  <div className="flex items-center gap-1.5 text-rose-700 font-bold text-xs uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4" />
                    Penting Diperhatikan
                  </div>
                  <p className="text-xs sm:text-sm text-rose-950 leading-relaxed">
                    Setiap kunjungan kontrol sangat penting untuk keberhasilan Perawatan Saluran Akar
                    (PSA). Datanglah tepat waktu atau ajukan perubahan jadwal lebih awal bila berhalangan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  {treatment
                    ? "Selamat! Seluruh jadwal kunjungan kontrol PSA Anda telah selesai."
                    : "Belum ada jadwal kontrol berikutnya."}
                </div>

                {isTreatmentCompleted && (
                  <div
                    className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      quizSubmission
                        ? "bg-sky-50/70 border-sky-200"
                        : "bg-gradient-to-r from-blue-600 to-sky-600 border-blue-500 text-white shadow-md shadow-blue-600/15"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          quizSubmission
                            ? "bg-sky-100 text-blue-700"
                            : "bg-white/20 text-white"
                        }`}
                      >
                        <ClipboardCheck className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-extrabold ${
                            quizSubmission ? "text-blue-950" : "text-white"
                          }`}
                        >
                          {quizSubmission
                            ? `Kuis Pemahaman PSA Selesai (Skor ${quizSubmission.score}/${quizSubmission.totalQuestions})`
                            : "Kuis Evaluasi Pemahaman PSA Tersedia!"}
                        </p>
                        <p
                          className={`text-xs mt-0.5 leading-relaxed ${
                            quizSubmission ? "text-slate-600" : "text-sky-100"
                          }`}
                        >
                          {quizSubmission
                            ? "Terima kasih telah menyelesaikan kuis pemahaman pada akhir rangkaian perawatan Anda."
                            : "Seluruh kunjungan Anda telah selesai. Silakan isi 10 soal kuis pemahaman perawatan saluran akar."}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/pasien/quiz"
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold shrink-0 transition ${
                        quizSubmission
                          ? "bg-white border border-sky-200 text-blue-700 hover:bg-sky-50"
                          : "bg-white text-blue-700 hover:bg-sky-50 shadow-sm"
                      }`}
                    >
                      {quizSubmission ? "Lihat Ringkasan" : "Kerjakan Kuis"}
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Menu Edukasi */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-start sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold text-blue-950">Materi Edukasi PSA</h2>
                <p className="text-xs text-slate-500">
                  Video edukasi dan panduan perawatan gigi selama terapi saluran akar
                </p>
              </div>
              <Link
                href="/pasien/education"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 shrink-0 whitespace-nowrap transition"
              >
                Lihat Semua
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {educations.map((edu) => {
                const isVideo = edu.jenisMedia === "VIDEO";
                return (
                  <Link
                    key={edu.id}
                    href={`/pasien/education/${edu.id}`}
                    className="group p-5 rounded-2xl border border-sky-100 bg-sky-50/50 hover:bg-sky-50 hover:border-blue-200 transition flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-white border border-blue-100 px-2.5 py-0.5 rounded-full">
                          {isVideo ? (
                            <PlayCircle className="w-3 h-3" />
                          ) : (
                            <BookOpen className="w-3 h-3" />
                          )}
                          {edu.kategori}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          {isVideo ? "Video" : "Artikel"}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-blue-950 text-sm group-hover:text-blue-700 transition">
                        {edu.judul}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {edu.ringkasan}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 inline-flex items-center gap-1">
                      {isVideo ? "Tonton Materi" : "Mulai Belajar"}{" "}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) */}
        <div className="xl:col-span-4 min-w-0 space-y-6">
          {/* Notifikasi Terbaru */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-blue-950 flex items-center gap-2 text-base">
                <Bell className="w-4 h-4 text-blue-600" />
                Notifikasi
              </h3>
              <Link href="/pasien/notifications" className="text-xs font-bold text-blue-600 hover:underline">
                Lihat Semua
              </Link>
            </div>
            {latestReminder ? (
              <Link
                href={`/pasien/visits/${latestReminder.visitId}`}
                className="block p-4 rounded-2xl bg-blue-50/80 border border-blue-100 hover:border-blue-200 text-xs space-y-1.5 transition"
              >
                <p className="font-bold text-blue-950">
                  Pengingat Kontrol ke-{latestReminder.visit.kunjunganKe}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  {latestReminder.pesan ||
                    `Halo ${patient.user.name.split(" ")[0]}, jangan lupa jadwal kontrol Anda.`}
                </p>
              </Link>
            ) : (
              <p className="text-xs text-slate-500 py-2">Belum ada pengingat terbaru.</p>
            )}
          </div>

          {/* Jadwal Kontrol */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-blue-950 text-base">Jadwal Kontrol</h3>
              <Link href="/pasien/visits" className="text-xs font-bold text-blue-600 hover:underline">
                Lihat Semua
              </Link>
            </div>
            {visits.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">Belum ada jadwal kunjungan.</p>
            ) : (
              <div className="space-y-2.5">
                {visits.map((v) => {
                  const isDone =
                    v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                    v.statusKehadiran === "HADIR_RESCHEDULE";
                  return (
                    <Link
                      key={v.id}
                      href={`/pasien/visits/${v.id}`}
                      className="flex items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-sky-50/50 transition"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900">Kontrol {v.kunjunganKe}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap ${
                          isDone
                            ? "bg-emerald-100 text-emerald-700"
                            : v.statusKehadiran === "RESCHEDULE"
                              ? "bg-amber-100 text-amber-700"
                              : v.statusKehadiran === "NO_SHOW"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {isDone
                          ? "Selesai"
                          : v.statusKehadiran === "RESCHEDULE"
                            ? "Reschedule"
                            : v.statusKehadiran === "NO_SHOW"
                              ? "Tidak Hadir"
                              : "Terjadwal"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info Dokter & Klinik */}
          {treatment && (
            <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-blue-950">Dokter &amp; Klinik</h3>
                  <p className="text-[11px] text-slate-500">Penanggung jawab perawatan Anda</p>
                </div>
              </div>
              <div className="text-xs space-y-1.5 pt-1 border-t border-slate-100">
                <p className="font-bold text-slate-900">{treatment.doctor.name}</p>
                <p className="text-slate-600">
                  {treatment.doctor.spesialisasi || "Konservasi Gigi (Sp.KG)"}
                  {treatment.doctor.klinik ? ` • ${treatment.doctor.klinik}` : ""}
                </p>
                {treatment.doctor.jamPraktik && (
                  <p className="text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    {treatment.doctor.jamPraktik}
                  </p>
                )}
                {treatment.doctor.alamatKlinik && (
                  <p className="text-slate-500 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    <span>{treatment.doctor.alamatKlinik}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Motivasi */}
          <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-3xl border border-blue-100 p-6 text-center space-y-2">
            <HeartHandshake className="w-8 h-8 text-blue-600 mx-auto" />
            <p className="text-xs font-extrabold text-blue-950 uppercase tracking-wider">
              Motivasi Kesehatan Gigi
            </p>
            <p className="text-xs text-slate-600 italic leading-relaxed">
              &ldquo;Setiap langkah kecil dalam merawat gigi adalah investasi besar untuk senyum
              sehatmu.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
