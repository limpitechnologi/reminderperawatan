import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  ShieldPlus,
  UserPlus,
  Users,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalPatients,
    todayVisits,
    onProgressCount,
    completedVisitsCount,
    overdueVisits,
    upcomingVisits,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.visit.count({
      where: { jadwalKontrol: { gte: startOfDay, lt: endOfDay } },
    }),
    prisma.treatment.count({ where: { status: "ON_PROGRESS" } }),
    prisma.visit.count({
      where: {
        statusKehadiran: { in: ["HADIR_TEPAT_WAKTU", "HADIR_RESCHEDULE"] },
      },
    }),
    prisma.visit.findMany({
      where: {
        statusKehadiran: { in: ["TERJADWAL", "NO_SHOW", "RESCHEDULE"] },
        jadwalKontrol: { lt: now },
      },
      include: {
        treatment: {
          include: {
            patient: { include: { user: true } },
          },
        },
      },
      orderBy: { jadwalKontrol: "asc" },
      take: 6,
    }),
    prisma.visit.findMany({
      where: {
        statusKehadiran: { in: ["TERJADWAL", "RESCHEDULE"] },
        jadwalKontrol: { gte: startOfDay },
      },
      include: {
        treatment: {
          include: {
            patient: { include: { user: true } },
          },
        },
      },
      orderBy: { jadwalKontrol: "asc" },
      take: 5,
    }),
  ]);

  const notAttendedOnSchedule = overdueVisits.length;
  const moreThan7Days = overdueVisits.filter((v) => v.jadwalKontrol < sevenDaysAgo).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ringkasan pasien, jadwal kunjungan hari ini, dan notifikasi pasien yang perlu follow up.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/doctors"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm transition"
          >
            <ShieldPlus className="w-4 h-4 text-sky-400" />
            Tambah Akun Dokter
          </Link>
          <Link
            href="/admin/monitoring"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 shadow-sm transition"
          >
            Monitoring
          </Link>
          <Link
            href="/admin/patients/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Pasien Baru
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link
          href="/admin/patients"
          className="group bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between gap-3 min-w-0 h-full"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide sm:tracking-wider leading-snug">
              Total Pasien
            </p>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
              {totalPatients}
            </p>
            <p className="text-[11px] text-blue-600 font-semibold mt-1.5 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100">
              Lihat daftar <ArrowRight className="w-3 h-3 shrink-0" />
            </p>
          </div>
        </Link>

        <Link
          href="/admin/schedule?filter=today"
          className="group bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-sky-300 hover:shadow-md transition flex flex-col justify-between gap-3 min-w-0 h-full"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide sm:tracking-wider leading-snug">
              Kunjungan Hari Ini
            </p>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
              <CalendarClock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
              {todayVisits}
            </p>
            <p className="text-[11px] text-sky-600 font-semibold mt-1.5 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100">
              Lihat jadwal <ArrowRight className="w-3 h-3 shrink-0" />
            </p>
          </div>
        </Link>

        <Link
          href="/admin/monitoring?tab=on-progress"
          className="group bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-amber-300 hover:shadow-md transition flex flex-col justify-between gap-3 min-w-0 h-full"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide sm:tracking-wider leading-snug">
              Pasien On-Progress
            </p>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
              {onProgressCount}
            </p>
            <p className="text-[11px] text-amber-600 font-semibold mt-1.5 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100">
              Pantau progres <ArrowRight className="w-3 h-3 shrink-0" />
            </p>
          </div>
        </Link>

        <Link
          href="/admin/schedule?filter=completed"
          className="group bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-emerald-300 hover:shadow-md transition flex flex-col justify-between gap-3 min-w-0 h-full"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide sm:tracking-wider leading-snug">
              Kunjungan Selesai
            </p>
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
              {completedVisitsCount}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1.5 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100">
              Rekap selesai <ArrowRight className="w-3 h-3 shrink-0" />
            </p>
          </div>
        </Link>
      </div>

      {/* Main Grid: Notifications & Upcoming Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Notifications / Follow Up */}
        <div className="lg:col-span-7 min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900">Notifikasi &amp; Follow-Up</h2>
              <p className="text-xs text-slate-500">Pasien yang melewati jadwal kontrol</p>
            </div>
            <Link
              href="/admin/notifications"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 shrink-0 whitespace-nowrap transition"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Link
              href="/admin/notifications?tab=belum-hadir"
              className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200/80 hover:bg-amber-100/70 transition flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-amber-950 font-medium leading-snug">
                <strong className="font-extrabold">{notAttendedOnSchedule}</strong> pasien belum hadir sesuai jadwal
              </p>
            </Link>

            <Link
              href="/admin/notifications?tab=melewati-jadwal"
              className="p-3.5 rounded-xl bg-rose-50/80 border border-rose-200/80 hover:bg-rose-100/70 transition flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <p className="text-xs sm:text-sm text-rose-950 font-medium leading-snug">
                <strong className="font-extrabold">{moreThan7Days}</strong> pasien melewati jadwal (&gt; 7 hari)
              </p>
            </Link>
          </div>

          {overdueVisits.length === 0 ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="text-sm text-slate-500 font-medium">
                Semua pasien terjadwal hadir sesuai rencana.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {overdueVisits.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 text-sm truncate">
                      {v.treatment.patient.user.name}{" "}
                      <span className="text-xs font-mono font-normal text-slate-500">
                        ({v.treatment.patient.noRekamMedis})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      Kunjungan ke-{v.kunjunganKe} • Jadwal:{" "}
                      {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })} •{" "}
                      {v.fokusPerawatan}
                    </p>
                  </div>
                  <Link
                    href={`/admin/patients/${v.treatment.patientId}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 shrink-0 transition"
                  >
                    Detail
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Schedule Preview */}
        <div className="lg:col-span-5 min-w-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900">Agenda Terdekat</h2>
              <p className="text-xs text-slate-500">Jadwal kontrol pasien yang akan datang</p>
            </div>
            <Link
              href="/admin/schedule"
              className="text-xs font-bold text-slate-700 hover:text-slate-900 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 shrink-0 whitespace-nowrap transition"
            >
              Semua Jadwal
            </Link>
          </div>

          {upcomingVisits.length === 0 ? (
            <div className="py-8 text-center">
              <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">Belum ada jadwal kunjungan mendatang.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingVisits.map((v) => (
                <Link
                  key={v.id}
                  href={`/admin/patients/${v.treatment.patientId}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50/80 hover:bg-blue-50/60 border border-slate-200/70 hover:border-blue-200 transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {v.treatment.patient.user.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      Kunjungan {v.kunjunganKe} • {v.fokusPerawatan}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-blue-700">
                      {v.jadwalKontrol.toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {v.jadwalKontrol.toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
