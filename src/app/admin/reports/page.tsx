import { prisma } from "@/lib/prisma";
import { ReportsCharts } from "@/components/admin/ReportsCharts";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  Sparkles,
  Stethoscope,
  TrendingUp,
} from "lucide-react";

export default async function AdminReportsPage() {
  const [treatments, visits] = await Promise.all([
    prisma.treatment.findMany({
      include: { visits: true },
    }),
    prisma.visit.findMany(),
  ]);

  const completedTreatments = treatments.filter((t) => t.status === "COMPLETED").length;
  const onProgressTreatments = treatments.filter((t) => t.status === "ON_PROGRESS").length;
  const droppedTreatments = treatments.filter((t) => t.status === "DROPPED").length;

  const attendedVisits = visits.filter(
    (v) =>
      v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
      v.statusKehadiran === "HADIR_RESCHEDULE"
  ).length;
  const noShowVisits = visits.filter((v) => v.statusKehadiran === "NO_SHOW").length;
  const scheduledVisits = visits.filter((v) => v.statusKehadiran === "TERJADWAL").length;
  const rescheduleVisits = visits.filter((v) => v.statusKehadiran === "RESCHEDULE").length;

  const complianceRate =
    visits.length > 0 ? Math.round((attendedVisits / visits.length) * 100) : 0;

  const caseMap = new Map<string, number>();
  for (const t of treatments) {
    caseMap.set(t.diagnosisPulpa, (caseMap.get(t.diagnosisPulpa) || 0) + 1);
  }
  const caseData = Array.from(caseMap.entries()).map(([name, count]) => ({ name, count }));

  const statusData = [
    { name: "Hadir", value: attendedVisits },
    { name: "Terjadwal", value: scheduledVisits },
    { name: "No-Show", value: noShowVisits },
    { name: "Reschedule", value: rescheduleVisits },
  ];

  // Diagnosis Breakdown Table for clinical evaluation
  const diagnosisBreakdown = Array.from(caseMap.entries()).map(([diagnosis, totalCases]) => {
    const matching = treatments.filter((t) => t.diagnosisPulpa === diagnosis);
    const completed = matching.filter((t) => t.status === "COMPLETED").length;
    const onProgress = matching.filter((t) => t.status === "ON_PROGRESS").length;
    const icd = matching[0]?.kodeIcd || "-";
    const completeRate = totalCases > 0 ? Math.round((completed / totalCases) * 100) : 0;
    return {
      diagnosis,
      icd,
      totalCases,
      completed,
      onProgress,
      completeRate,
    };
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
              Laporan Klinis &amp; Analitik Kepatuhan
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Rekapitulasi tingkat kepatuhan kunjungan kontrol, distribusi kasus PSA, dan ekspor dataset siap olah SPSS/Excel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/api/admin/export?format=xlsx"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ekspor Excel (.XLSX)</span>
            </a>
            <a
              href="/api/admin/export?format=csv"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor CSV</span>
            </a>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tingkat Kepatuhan */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-blue-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tingkat Kepatuhan
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
              {complianceRate}%
            </span>
            <span className="text-xs font-medium text-slate-400">rasio hadir</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Kepatuhan Kontrol PSA</span>
            <span className="font-semibold text-blue-600 text-xs">Optimal</span>
          </div>
        </div>

        {/* Pasien Selesai */}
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
              {completedTreatments}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Obturasi &amp; Restorasi Selesai</span>
            <span className="font-semibold text-emerald-600 text-xs">Tuntas</span>
          </div>
        </div>

        {/* Pasien On-Progress */}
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
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 tracking-tight">
              {onProgressTreatments}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Tahap Medikasi Aktif</span>
            <span className="font-semibold text-amber-600 text-xs">On-Progress</span>
          </div>
        </div>

        {/* Tidak Selesai / No-Show */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-rose-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              No-Show &amp; Dropped
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-600 tracking-tight">
              {droppedTreatments + noShowVisits}
            </span>
            <span className="text-xs font-medium text-slate-400">sesi</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Melewati Kontrol</span>
            <span className="font-semibold text-rose-600 text-xs">Evaluasi</span>
          </div>
        </div>
      </div>

      {/* Charts Section (Rendered without double wrapper) */}
      <ReportsCharts caseData={caseData} statusData={statusData} />

      {/* Clinical Breakdown Table - SPSS Ready */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Rekapitulasi Kasus Klinis Endodontik (SPSS Ready)
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                {diagnosisBreakdown.length} Diagnosa
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Distribusi kepatuhan dan status penyelesaian perawatan saluran akar per klasifikasi ICD-10.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            Total Kasus: <strong className="text-slate-900">{treatments.length}</strong>
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="py-3 px-4 sm:px-5">Klasifikasi Diagnosa Pulpa</th>
                <th className="py-3 px-3 sm:px-4">Kode ICD-10</th>
                <th className="py-3 px-4 text-center">Total Kasus</th>
                <th className="py-3 px-4 text-center">Tuntas (Obturasi)</th>
                <th className="py-3 px-4 text-center">Dalam Perawatan</th>
                <th className="py-3 px-4 sm:px-5 text-right">Tingkat Ketuntasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {diagnosisBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    Belum ada data perawatan yang tercatat.
                  </td>
                </tr>
              ) : (
                diagnosisBreakdown.map((row) => (
                  <tr key={row.diagnosis} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 sm:px-5 font-bold text-slate-900">
                      {row.diagnosis}
                    </td>
                    <td className="py-3.5 px-3 sm:px-4 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/80">
                        {row.icd}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-slate-900">
                      {row.totalCases}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-emerald-600">
                      {row.completed}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-amber-600">
                      {row.onProgress}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        {row.completeRate}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
