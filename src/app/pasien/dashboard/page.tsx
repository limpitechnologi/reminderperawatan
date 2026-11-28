import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  AlertCircle,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Star,
  Trophy,
} from "lucide-react";
import {
  RootCanalIllustration,
  ToothMascot,
  ToothbrushIllustration,
} from "@/components/SmileCareMascot";

function computeDaysUntil(target: Date): number {
  return Math.ceil((target.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default async function PasienDashboardPage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const [patient, educations] = await Promise.all([
    prisma.patient.findUnique({
      where: { id: session.patientId },
      include: {
        user: true,
        treatments: {
          orderBy: { createdAt: "desc" },
          include: {
            visits: { orderBy: { kunjunganKe: "asc" } },
          },
        },
      },
    }),
    prisma.education.findMany({ take: 2, orderBy: { id: "asc" } }),
  ]);

  if (!patient) redirect("/login?role=patient");

  const treatment = patient.treatments[0];
  const visits = treatment?.visits || [];
  const completedCount = visits.filter(
    (v) =>
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE"
  ).length;
  const nextVisit = visits.find(
    (v) => v.statusKehadiran === "TERJADWAL" || v.statusKehadiran === "RESCHEDULE"
  );

  const daysUntilNext = nextVisit ? computeDaysUntil(nextVisit.jadwalKontrol) : null;
  const firstName = patient.user.name.split(" ")[0];

  return (
    <div className="space-y-5">
      {/* Main 3-Column Bento Grid matching UI1.jpeg */}
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        {/* Left & Center (2 columns) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Greeting Hero Banner */}
          <div className="bg-gradient-to-r from-[#E0F2FE] via-[#EFF6FF] to-[#DBEAFE] rounded-3xl p-6 border border-sky-200/70 shadow-xs flex items-center justify-between gap-4">
            <div className="space-y-2.5 max-w-md">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-950">
                Halo, {firstName}! 👋
              </h1>
              <p className="text-sm text-slate-600 font-medium">
                Semangat terus untuk menjaga kesehatan gigi kamu!
              </p>
              <div className="bg-white/85 backdrop-blur-xs rounded-2xl px-4 py-2.5 border border-sky-100 text-xs text-slate-600 italic shadow-2xs">
                &ldquo;Gigi sehat hari ini, senyum lebih percaya diri esok hari.&rdquo;
              </div>
            </div>
            <div className="hidden sm:flex flex-col items-center shrink-0 text-center">
              <ToothMascot className="w-24 h-24" />
              <span className="text-[11px] font-bold text-sky-700 mt-1">
                Senyum sehat bersama SmileCare ♡
              </span>
            </div>
          </div>

          {/* Progres Perawatan & Kunjungan Kontrol Berikutnya */}
          <div className="grid sm:grid-cols-2 gap-5">
            {/* Progres Perawatan Kamu */}
            <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-blue-950">
                    Progres Perawatan Kamu
                  </h2>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                    {completedCount}/{visits.length}
                  </span>
                </div>

                {treatment ? (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500">
                      <strong className="text-slate-700">{treatment.diagnosisPulpa}</strong> • Gigi{" "}
                      {treatment.nomorGigi}
                    </p>
                    <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
                      {visits.map((v, idx) => {
                        const isDone =
                          v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                          v.statusKehadiran === "HADIR_RESCHEDULE";
                        return (
                          <div key={v.id} className="flex items-center gap-1.5 shrink-0">
                            <div className="flex flex-col items-center text-center">
                              <div
                                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 ${
                                  isDone
                                    ? "bg-emerald-500 border-emerald-200 text-white"
                                    : "bg-sky-50 border-sky-200 text-blue-600"
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </div>
                              <span className="text-[10px] font-bold text-slate-700 mt-1">
                                Kontrol {v.kunjunganKe}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {v.jadwalKontrol.toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                })}
                              </span>
                            </div>
                            {idx < visits.length - 1 && (
                              <div className="w-4 h-0.5 bg-sky-200 -mt-5" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">Belum ada rencana perawatan aktif.</p>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/70 flex items-start gap-2.5">
                <Trophy className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-extrabold text-amber-900">Terus semangat!</p>
                  <p className="text-[11px] text-amber-800/90 leading-snug">
                    Kamu sudah berada di jalur yang tepat untuk menyelesaikan perawatan saluran akar.
                  </p>
                </div>
              </div>
            </div>

            {/* Kunjungan Kontrol Berikutnya */}
            <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-5 space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3">
                <h2 className="text-base font-extrabold text-blue-950">
                  Kunjungan Kontrol Berikutnya
                </h2>

                {nextVisit ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-base font-extrabold text-blue-950">
                          {nextVisit.jadwalKontrol.toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-xs font-bold text-sky-600">
                          {daysUntilNext !== null && daysUntilNext >= 0
                            ? `(${daysUntilNext === 0 ? "Hari ini!" : `${daysUntilNext} hari lagi`})`
                            : "(Jadwal terlewat — segera hubungi klinik)"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/pasien/visits/${nextVisit.id}`}
                      className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-xs"
                    >
                      Lihat Detail
                    </Link>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    Selamat! Seluruh jadwal kunjungan kontrol PSA Anda telah selesai.
                  </div>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200/80 space-y-1">
                <p className="text-xs font-extrabold text-rose-700 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Ingat ya!
                </p>
                <p className="text-[11px] text-rose-900/90 leading-snug">
                  Setiap kunjungan kontrol sangat penting untuk keberhasilan perawatan. Jangan lupa
                  datang sesuai jadwal!
                </p>
              </div>
            </div>
          </div>

          {/* Menu Edukasi & Motivasi Hari Ini */}
          <div className="grid sm:grid-cols-3 gap-5">
            <div className="sm:col-span-2 bg-white rounded-3xl border border-sky-100 shadow-xs p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-extrabold text-blue-950">Menu Edukasi</h2>
                  <p className="text-[11px] text-slate-500">Pilih topik yang ingin kamu pelajari</p>
                </div>
                <Link
                  href="/pasien/education"
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Lihat Semua
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                {educations.map((edu, index) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-2xl border border-sky-100 bg-sky-50/40 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      {index === 0 ? (
                        <RootCanalIllustration className="w-12 h-12 shrink-0" />
                      ) : (
                        <ToothbrushIllustration className="w-12 h-12 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-blue-950 text-xs leading-snug">
                          {edu.judul}
                        </h3>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                          {edu.ringkasan}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={`/pasien/education/${edu.id}`}
                      className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-blue-600 text-white text-[11px] font-bold hover:bg-blue-700 transition"
                    >
                      Mulai Belajar →
                    </Link>
                  </div>
                ))}
              </div>
            </div>

            {/* Motivasi Hari Ini */}
            <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-5 flex flex-col items-center justify-between text-center space-y-2.5">
              <span className="text-xs font-extrabold text-blue-950">Motivasi Hari Ini</span>
              <p className="text-[11px] text-slate-600 italic leading-snug">
                &ldquo;Gigi yang sehat adalah kunci untuk hidup yang lebih bahagia.&rdquo;
              </p>
              <ToothMascot className="w-16 h-16" />
              <div className="px-3 py-1.5 rounded-xl bg-sky-50 text-[10px] font-bold text-sky-700">
                Kamu bisa! Terus jaga kesehatan gigi!
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Notifikasi & Jadwal Kontrol */}
        <div className="space-y-5">
          {/* Notifikasi */}
          <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-blue-950 text-base">Notifikasi</h3>
              <Link href="/pasien/notifications" className="text-xs font-bold text-blue-600">
                Lihat Semua
              </Link>
            </div>

            <div className="space-y-2.5">
              {nextVisit && (
                <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-100 flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="text-[11px]">
                    <p className="font-bold text-blue-950">Pengingat Kunjungan Kontrol</p>
                    <p className="text-slate-600 mt-0.5">
                      Halo {firstName}, jangan lupa kontrol pada{" "}
                      {nextVisit.jadwalKontrol.toLocaleDateString("id-ID", {
                        dateStyle: "medium",
                      })}
                      , ya!
                    </p>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="text-[11px]">
                  <p className="font-bold text-blue-950">Edukasi Baru Tersedia</p>
                  <p className="text-slate-600 mt-0.5">
                    Yuk pelajari tentang Perawatan Saluran Akar (PSA) di menu Edukasi.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/60 border border-amber-100 flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4" />
                </div>
                <div className="text-[11px]">
                  <p className="font-bold text-blue-950">Motivasi Hari Ini</p>
                  <p className="text-slate-600 mt-0.5">
                    Setiap langkah kecil dalam merawat gigi adalah investasi besar untuk senyummu!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Jadwal Kontrol */}
          <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-blue-950 text-base">Jadwal Kontrol</h3>
              <Link href="/pasien/visits" className="text-xs font-bold text-blue-600">
                Lihat Semua
              </Link>
            </div>
            <div className="space-y-2.5">
              {visits.map((v) => {
                const isDone =
                  v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                  v.statusKehadiran === "HADIR_RESCHEDULE";
                const isNext = nextVisit?.id === v.id;
                return (
                  <Link
                    key={v.id}
                    href={`/pasien/visits/${v.id}`}
                    className="flex items-center justify-between p-3 rounded-2xl border border-sky-100 hover:bg-sky-50/60 transition"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-blue-950">
                        Kontrol {v.kunjunganKe}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          isDone
                            ? "bg-emerald-100 text-emerald-700"
                            : isNext
                              ? "bg-sky-100 text-blue-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {isDone ? "Selesai" : isNext ? "Akan datang" : "Menunggu"}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer Banner matching UI1.jpeg */}
      <div className="bg-gradient-to-r from-[#E0F2FE] via-[#EFF6FF] to-[#DCFCE7] rounded-3xl px-6 py-4 border border-sky-200/60 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold text-blue-950">
            Perawatan Gigi, Investasi untuk Masa Depan
          </p>
          <p className="text-xs text-slate-600">
            Dengan edukasi, pengingat, dan kontrol rutin, mari wujudkan senyum sehat sepanjang hayat.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-sky-700">Sehat Gigi, Sehat Masa Depan ♡</span>
          <ToothMascot className="w-11 h-11" />
        </div>
      </div>
    </div>
  );
}
