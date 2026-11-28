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
  HeartHandshake,
  Sparkles,
} from "lucide-react";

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

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-sky-500 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Halo, {patient.user.name.split(" ")[0]}!
          </h1>
          <p className="text-sky-100 text-sm sm:text-base">
            Semangat terus untuk menjaga kesehatan gigi kamu!
          </p>
          <p className="text-xs bg-white/15 inline-block px-3 py-1.5 rounded-xl backdrop-blur-sm">
            &ldquo;Gigi sehat hari ini, senyum lebih percaya diri esok hari.&rdquo;
          </p>
        </div>
        <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center min-w-[140px]">
          <Sparkles className="w-8 h-8 mx-auto mb-1 text-yellow-200" />
          <p className="text-xs font-semibold text-sky-100">No. Rekam Medis</p>
          <p className="font-extrabold text-sm">{patient.noRekamMedis}</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Progres Perawatan */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-blue-950">Progres Perawatan Kamu</h2>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                {completedCount}/{visits.length} Kunjungan
              </span>
            </div>

            {treatment ? (
              <>
                <p className="text-xs text-slate-500">
                  Diagnosa: <strong className="text-slate-700">{treatment.diagnosisPulpa}</strong> •{" "}
                  Gigi {treatment.nomorGigi}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {visits.map((v) => {
                    const isDone =
                      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                      v.statusKehadiran === "HADIR_RESCHEDULE";
                    return (
                      <div
                        key={v.id}
                        className={`p-3 rounded-2xl border text-center space-y-1 ${
                          isDone
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                            : "bg-sky-50/60 border-sky-100 text-slate-700"
                        }`}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 mx-auto ${
                            isDone ? "text-emerald-600" : "text-slate-300"
                          }`}
                        />
                        <p className="text-xs font-bold">Kontrol {v.kunjunganKe}</p>
                        <p className="text-[11px]">
                          {v.jadwalKontrol.toLocaleDateString("id-ID", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">Belum ada rencana perawatan aktif.</p>
            )}
          </div>

          {/* Kunjungan Kontrol Berikutnya */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-blue-950">
              Kunjungan Kontrol Berikutnya
            </h2>

            {nextVisit ? (
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 space-y-2">
                  <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                    <Calendar className="w-4 h-4" />
                    Kontrol ke-{nextVisit.kunjunganKe}
                  </div>
                  <p className="text-xl font-extrabold text-blue-950">
                    {nextVisit.jadwalKontrol.toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <p className="text-xs font-semibold text-sky-700">
                    {daysUntilNext !== null && daysUntilNext >= 0
                      ? `(${daysUntilNext === 0 ? "Hari ini!" : `${daysUntilNext} hari lagi`})`
                      : "(Jadwal terlewat — segera hubungi klinik)"}
                  </p>
                  <Link
                    href={`/pasien/visits/${nextVisit.id}`}
                    className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition mt-2"
                  >
                    Lihat Detail
                  </Link>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-rose-700 font-bold text-xs">
                    <AlertCircle className="w-4 h-4" />
                    Ingat ya!
                  </div>
                  <p className="text-xs text-rose-900 leading-relaxed">
                    Setiap kunjungan kontrol sangat penting untuk keberhasilan Perawatan Saluran
                    Akar (PSA). Jangan lupa datang sesuai jadwal atau ajukan reschedule bila
                    berhalangan.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                Selamat! Seluruh jadwal kunjungan kontrol PSA Anda telah selesai.
              </div>
            )}
          </div>

          {/* Menu Edukasi */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-blue-950">Menu Edukasi</h2>
              <Link href="/pasien/education" className="text-xs font-bold text-blue-600 hover:underline">
                Lihat Semua
              </Link>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {educations.map((edu) => (
                <Link
                  key={edu.id}
                  href={`/pasien/education/${edu.id}`}
                  className="p-4 rounded-2xl border border-sky-100 bg-sky-50/50 hover:bg-sky-50 transition flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600">
                      <BookOpen className="w-3.5 h-3.5" />
                      {edu.kategori}
                    </span>
                    <h3 className="font-bold text-blue-950 text-sm">{edu.judul}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{edu.ringkasan}</p>
                  </div>
                  <span className="text-xs font-bold text-blue-600 inline-flex items-center gap-1">
                    Mulai Belajar <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Notifikasi, Jadwal Kontrol, Motivasi */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-blue-950 flex items-center gap-2 text-base">
                <Bell className="w-4 h-4 text-blue-600" />
                Notifikasi
              </h3>
              <Link href="/pasien/notifications" className="text-xs font-bold text-blue-600">
                Lihat Semua
              </Link>
            </div>
            {nextVisit ? (
              <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-100 text-xs space-y-1">
                <p className="font-bold text-blue-900">Pengingat Kunjungan Kontrol</p>
                <p className="text-slate-600">
                  Halo {patient.user.name.split(" ")[0]}, jangan lupa kontrol pada{" "}
                  {nextVisit.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}.
                </p>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Belum ada pengingat terbaru.</p>
            )}
          </div>

          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 space-y-3">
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
                return (
                  <Link
                    key={v.id}
                    href={`/pasien/visits/${v.id}`}
                    className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 hover:bg-sky-50/50 transition"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">Kontrol {v.kunjunganKe}</p>
                      <p className="text-[11px] text-slate-500">
                        {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        isDone
                          ? "bg-emerald-100 text-emerald-700"
                          : v.statusKehadiran === "RESCHEDULE"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {isDone ? "Selesai" : v.statusKehadiran === "RESCHEDULE" ? "Reschedule" : "Akan datang"}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-3xl border border-blue-100 p-5 text-center space-y-2">
            <HeartHandshake className="w-8 h-8 text-blue-600 mx-auto" />
            <p className="text-xs font-bold text-blue-950">Motivasi Hari Ini</p>
            <p className="text-xs text-slate-600 italic">
              &ldquo;Setiap langkah kecil dalam merawat gigi adalah investasi besar untuk senyum
              sehatmu.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
