import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  FileSpreadsheet,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserPlus,
} from "lucide-react";

export default async function AdminMonitoringPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolvedParams = searchParams ? await searchParams : {};
  const tab = resolvedParams.tab || "all";

  const patients = await prisma.patient.findMany({
    include: {
      user: true,
      treatments: {
        orderBy: { createdAt: "desc" },
        include: {
          visits: { orderBy: { kunjunganKe: "asc" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();

  const rows = patients.map((p) => {
    const t = p.treatments[0];
    const total = t?.visits.length || 0;
    const done =
      t?.visits.filter(
        (v) =>
          v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
          v.statusKehadiran === "HADIR_RESCHEDULE"
      ).length || 0;
    const hasNoShow = t?.visits.some((v) => v.statusKehadiran === "NO_SHOW") || false;
    const isOverdue =
      t?.visits.some(
        (v) =>
          v.statusKehadiran === "TERJADWAL" && v.jadwalKontrol < now
      ) || false;

    // Next scheduled visit
    const nextVisit = t?.visits.find(
      (v) => v.statusKehadiran === "TERJADWAL"
    );

    let displayStatus: "Selesai" | "Tidak Hadir" | "Terlambat" | "On-Progress" = "On-Progress";
    if (t?.status === "COMPLETED") displayStatus = "Selesai";
    else if (hasNoShow) displayStatus = "Tidak Hadir";
    else if (isOverdue) displayStatus = "Terlambat";

    return { p, t, total, done, hasNoShow, isOverdue, nextVisit, displayStatus };
  });

  const counts = {
    all: rows.length,
    onProgress: rows.filter((r) => r.t?.status === "ON_PROGRESS" && !r.hasNoShow && !r.isOverdue).length,
    completed: rows.filter((r) => r.t?.status === "COMPLETED").length,
    attention: rows.filter((r) => r.hasNoShow || r.isOverdue).length,
  };

  const filtered = rows.filter((r) => {
    if (tab === "on-progress") return r.t?.status === "ON_PROGRESS" && !r.hasNoShow && !r.isOverdue;
    if (tab === "completed") return r.t?.status === "COMPLETED";
    if (tab === "attention") return r.hasNoShow || r.isOverdue;
    return true;
  });

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(date);
  };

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
              Monitoring Pasien PSA
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Pantau kepatuhan jadwal kontrol medikasi intrakanal, evaluasi no-show, dan progres perawatan saluran akar secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/patients/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Pasien</span>
            </Link>
            <Link
              href="/admin/reports"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Laporan Klinis</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pasien Monitored */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-blue-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Pasien PSA
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {counts.all}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Database Aktif</span>
            <span className="font-semibold text-blue-600 text-xs">Monitoring</span>
          </div>
        </div>

        {/* Dalam Perawatan (On-Progress) */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-amber-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Dalam Perawatan
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
              {counts.onProgress}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Tahap Preparasi/Medikasi</span>
            <span className="font-semibold text-amber-600 text-xs">On-Progress</span>
          </div>
        </div>

        {/* Perawatan Tuntas (Selesai) */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-emerald-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Perawatan Tuntas
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">
              {counts.completed}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Obturasi &amp; Restorasi Selesai</span>
            <span className="font-semibold text-emerald-600 text-xs">100% Tuntas</span>
          </div>
        </div>

        {/* Perlu Perhatian / Follow-Up */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-rose-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Perlu Follow-Up
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-600 tracking-tight">
              {counts.attention}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">No-Show / Lewat Jadwal</span>
            <span className="font-semibold text-rose-600 text-xs">Perhatian</span>
          </div>
        </div>
      </div>

      {/* Main Table Container Card - Perfectly Proportioned Without Overflow Clipping */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Card Header dengan Segmented Control & Status Info */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Database Monitoring Pasien</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                {filtered.length} Pasien
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Monitoring kehadiran pasien, kepatuhan medikasi saluran akar, dan riwayat kontrol.
            </p>
          </div>

          {/* Segmented Filter Control */}
          <div className="p-1 rounded-xl bg-slate-100 inline-flex items-center gap-1 border border-slate-200/60 self-start sm:self-auto shrink-0">
            {[
              { key: "all", label: `Semua (${counts.all})` },
              { key: "on-progress", label: `On-Progress (${counts.onProgress})` },
              { key: "completed", label: `Selesai (${counts.completed})` },
              { key: "attention", label: `Perlu Follow-Up (${counts.attention})` },
            ].map((item) => {
              const isActive = tab === item.key;
              return (
                <Link
                  key={item.key}
                  href={`/admin/monitoring?tab=${item.key}`}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    isActive
                      ? "bg-white text-slate-900 shadow-2xs font-bold"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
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
                <th className="py-3 px-4">Status &amp; Jadwal Kontrol</th>
                <th className="py-3 px-4 sm:px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-slate-400 text-xs">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 mx-auto flex items-center justify-center mb-2">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    Tidak ada pasien yang sesuai dengan filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map(({ p, t, total, done, nextVisit, displayStatus }) => {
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

                      {/* No. Rekam Medis (Never wraps vertically!) */}
                      <td className="py-3.5 px-3 sm:px-4">
                        <span className="inline-block font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                          {p.noRekamMedis}
                        </span>
                      </td>

                      {/* Gigi & Diagnosa */}
                      <td className="py-3.5 px-4">
                        {t ? (
                          <div className="space-y-0.5 max-w-[240px]">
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
                          <span className="text-slate-400 italic">Belum ada diagnosa</span>
                        )}
                      </td>

                      {/* Progres Kunjungan */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1 w-28 sm:w-32">
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-600">
                            <span>{done}/{total} Kontrol</span>
                            <span className="text-[10px] font-semibold text-slate-400">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                pct === 100
                                  ? "bg-emerald-500"
                                  : pct >= 50
                                  ? "bg-blue-600"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status & Jadwal Kontrol */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div>
                          {displayStatus === "Selesai" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              Perawatan Tuntas
                            </span>
                          ) : displayStatus === "Tidak Hadir" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                              Tidak Hadir (No-Show)
                            </span>
                          ) : displayStatus === "Terlambat" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                              Terlambat Kontrol
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200/60">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
                              On-Progress
                            </span>
                          )}

                          {/* Next visit date below status */}
                          {nextVisit ? (
                            <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 font-medium">
                              <CalendarClock className="w-3 h-3 text-blue-600" />
                              <span>{formatDate(nextVisit.jadwalKontrol)} (Sesi {nextVisit.kunjunganKe})</span>
                            </div>
                          ) : displayStatus === "Selesai" ? (
                            <div className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1 font-medium">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Tuntas Seluruh Sesi</span>
                            </div>
                          ) : null}
                        </div>
                      </td>

                      {/* Aksi */}
                      <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/patients/${p.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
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
