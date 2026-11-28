import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Plus,
  QrCode,
  Search,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";

export default async function AdminPatientsPage({
  searchParams,
}: {
  searchParams?: Promise<{ search?: string; status?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const query = resolvedParams.search?.toLowerCase().trim() || "";
  const statusFilter = resolvedParams.status || "ALL";

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  const [allPatients, todayVisitsCount] = await Promise.all([
    prisma.patient.findMany({
      include: {
        user: true,
        treatments: {
          orderBy: { createdAt: "desc" },
          include: { visits: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.visit.count({
      where: { jadwalKontrol: { gte: startOfDay, lt: endOfDay } },
    }),
  ]);

  const totalCount = allPatients.length;
  const onProgressCount = allPatients.filter((p) => p.treatments[0]?.status === "ON_PROGRESS").length;
  const completedCount = allPatients.filter((p) => p.treatments[0]?.status === "COMPLETED").length;

  const filteredPatients = allPatients.filter((p) => {
    const t = p.treatments[0];
    const matchStatus =
      statusFilter === "ALL" ||
      (statusFilter === "ON_PROGRESS" && t?.status === "ON_PROGRESS") ||
      (statusFilter === "COMPLETED" && t?.status === "COMPLETED");

    if (!matchStatus) return false;
    if (!query) return true;

    const nameMatch = p.user.name.toLowerCase().includes(query);
    const rmMatch = p.noRekamMedis.toLowerCase().includes(query);
    const toothMatch = t?.nomorGigi?.toLowerCase().includes(query);
    const phoneMatch = p.user.phone?.toLowerCase().includes(query);
    return nameMatch || rmMatch || toothMatch || phoneMatch;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Poli Konservasi Gigi (Sp.KG)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Daftar Pasien PSA
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Manajemen rekam medis endodontik, riwayat medikasi saluran akar, dan monitoring kepatuhan jadwal kontrol.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/patients/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Pasien Baru</span>
            </Link>
            <Link
              href="/admin/reports"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Ekspor Data</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pasien */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-blue-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Pasien PSA
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {totalCount}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Pasien Konservasi Gigi</span>
            <span className="font-semibold text-blue-600 text-xs">Aktif</span>
          </div>
        </div>

        {/* Kunjungan Hari Ini */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-sky-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Jadwal Hari Ini
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {todayVisitsCount}
            </span>
            <span className="text-xs font-medium text-slate-400">kunjungan</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            {todayVisitsCount > 0 ? (
              <span className="text-sky-700 font-semibold flex items-center gap-1.5 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" /> Perlu dilayani
              </span>
            ) : (
              <span className="text-slate-400 text-[11px]">Semua terlayani</span>
            )}
            <span className="text-slate-400 font-mono text-[10px]">Hari Ini</span>
          </div>
        </div>

        {/* Pasien On-Progress */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-amber-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              PSA On-Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
              {onProgressCount}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus aktif</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Tahap preparasi/medikasi</span>
            <span className="font-semibold text-amber-700 text-xs">Dalam Rawat</span>
          </div>
        </div>

        {/* Perawatan Selesai */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-emerald-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Kasus Selesai
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">
              {completedCount}
            </span>
            <span className="text-xs font-semibold text-emerald-600">Obturasi</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Restorasi tuntas</span>
            <span className="font-semibold text-emerald-600 text-xs">100% Sukses</span>
          </div>
        </div>
      </div>

      {/* Main Table Container Card - Professional EHR Density */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Card Header dengan Segmented Control & Status Info */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Database Rekam Medis Pasien</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                {filteredPatients.length} Pasien
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Daftar pasien perawatan saluran akar gigi dan pemantauan riwayat kontrol.
            </p>
          </div>

          {/* Segmented Filter Control */}
          <div className="p-1 rounded-xl bg-slate-100 inline-flex items-center gap-1 border border-slate-200/60 self-start sm:self-auto shrink-0">
            <Link
              href="/admin/patients"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                statusFilter === "ALL"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Semua ({totalCount})
            </Link>
            <Link
              href="/admin/patients?status=ON_PROGRESS"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                statusFilter === "ON_PROGRESS"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              On-Progress ({onProgressCount})
            </Link>
            <Link
              href="/admin/patients?status=COMPLETED"
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                statusFilter === "COMPLETED"
                  ? "bg-white text-slate-900 shadow-2xs font-bold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Selesai ({completedCount})
            </Link>
          </div>
        </div>

        {/* Enterprise Data Table - Perfectly Proportioned Without Overflow Clipping */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="py-3 px-4 sm:px-5">Pasien &amp; Kontak</th>
                <th className="py-3 px-3 sm:px-4">No. Rekam Medis</th>
                <th className="py-3 px-4">Gigi &amp; Diagnosa PSA</th>
                <th className="py-3 px-4">Progres Kunjungan</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 sm:px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredPatients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400 text-xs">
                    Tidak ada pasien yang sesuai dengan filter ini.
                  </td>
                </tr>
              ) : (
                filteredPatients.map((p) => {
                  const t = p.treatments[0];
                  const total = t?.visits.length || 0;
                  const done =
                    t?.visits.filter(
                      (v) =>
                        v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                        v.statusKehadiran === "HADIR_RESCHEDULE"
                    ).length || 0;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  const initials = p.user.name
                    .replace(/drg\.|S\.T\.|S\.Ked|,/g, "")
                    .trim()
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase();

                  const isComplete = t?.status === "COMPLETED";

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Pasien & Kontak */}
                      <td className="py-3.5 px-4 sm:px-5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 border border-blue-100">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-xs truncate hover:text-blue-600 transition">
                              <Link href={`/admin/patients/${p.id}`}>{p.user.name}</Link>
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{p.user.phone}</p>
                          </div>
                        </div>
                      </td>

                      {/* No. Rekam Medis */}
                      <td className="py-3.5 px-3 sm:px-4">
                        <span className="inline-block font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                          {p.noRekamMedis}
                        </span>
                      </td>

                      {/* Gigi & Diagnosa */}
                      <td className="py-3.5 px-4">
                        {t ? (
                          <div className="space-y-0.5 max-w-[260px]">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-1.5 py-0.2 rounded shrink-0">
                                #{t.nomorGigi}
                              </span>
                              <span className="font-semibold text-slate-800 text-xs truncate">
                                {t.diagnosisPulpa}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">
                              {t.diagnosisApikal} • ICD: {t.kodeIcd}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* Progres Kunjungan */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 w-28 sm:w-32">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-slate-700 whitespace-nowrap">
                              {done}/{total} Kontrol
                            </span>
                            <span className="text-slate-400 font-mono">{pct}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isComplete
                                  ? "bg-emerald-500"
                                  : "bg-blue-600"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${
                            isComplete
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80"
                              : "bg-blue-50 text-blue-700 border border-blue-200/80"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isComplete ? "bg-emerald-500" : "bg-blue-500 animate-pulse"
                            }`}
                          />
                          {isComplete ? "Perawatan Tuntas" : "On-Progress"}
                        </span>
                      </td>

                      {/* Aksi */}
                      <td className="py-3.5 px-4 sm:px-5 whitespace-nowrap text-right">
                        <Link
                          href={`/admin/patients/${p.id}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500" />
                          <span>Detail &amp; QR</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
