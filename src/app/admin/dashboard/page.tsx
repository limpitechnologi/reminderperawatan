import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  UserPlus,
  Users,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [totalPatients, todayVisits, onProgressCount, completedTreatments, overdueVisits] =
    await Promise.all([
      prisma.patient.count(),
      prisma.visit.count({
        where: { jadwalKontrol: { gte: startOfDay, lt: endOfDay } },
      }),
      prisma.treatment.count({ where: { status: "ON_PROGRESS" } }),
      prisma.treatment.count({ where: { status: "COMPLETED" } }),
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
    ]);

  const moreThan7Days = overdueVisits.filter((v) => v.jadwalKontrol < sevenDaysAgo).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Dashboard Dokter Sp.KG</h1>
          <p className="text-sm text-slate-500">
            Ringkasan pasien, jadwal kunjungan hari ini, dan notifikasi follow-up.
          </p>
        </div>
        <Link
          href="/admin/patients/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pasien Baru
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Total Pasien</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{totalPatients}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Kunjungan Hari Ini</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{todayVisits}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <CalendarClock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Pasien On-Progress</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{onProgressCount}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Perawatan Selesai</p>
            <p className="text-3xl font-extrabold text-slate-900 mt-1">{completedTreatments}</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Notifications / Follow Up */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Notifikasi &amp; Follow-Up</h2>
          <Link
            href="/admin/notifications"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-sm text-amber-900 font-medium">
              <strong>{overdueVisits.length}</strong> kunjungan belum hadir / perlu verifikasi
            </p>
          </div>
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-sm text-rose-900 font-medium">
              <strong>{moreThan7Days}</strong> pasien melewati jadwal (&gt; 7 hari)
            </p>
          </div>
        </div>

        {overdueVisits.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            Belum ada pasien yang melewati jadwal kontrol.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {overdueVisits.map((v) => (
              <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">
                    {v.treatment.patient.user.name}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      (RM: {v.treatment.patient.noRekamMedis})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Kunjungan ke-{v.kunjunganKe} • Jadwal:{" "}
                    {v.jadwalKontrol.toLocaleDateString("id-ID")} • {v.fokusPerawatan}
                  </p>
                </div>
                <Link
                  href={`/admin/patients/${v.treatment.patientId}`}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Detail
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
