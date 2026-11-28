import { prisma } from "@/lib/prisma";
import { ReportsCharts } from "@/components/admin/ReportsCharts";
import { Download } from "lucide-react";

export default async function AdminReportsPage() {
  const [treatments, visits] = await Promise.all([
    prisma.treatment.findMany(),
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Laporan &amp; Evaluasi</h1>
          <p className="text-sm text-slate-500">
            Rekap tingkat kepatuhan kunjungan pasien PSA dan ekspor data siap olah SPSS.
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href="/api/admin/export?format=xlsx"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export .XLSX
          </a>
          <a
            href="/api/admin/export?format=csv"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export .CSV
          </a>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Tingkat Kepatuhan</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-1">{complianceRate}%</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Pasien Selesai</p>
          <p className="text-3xl font-extrabold text-emerald-600 mt-1">{completedTreatments}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Pasien On-Progress</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{onProgressTreatments}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase">Tidak Selesai / No-Show</p>
          <p className="text-3xl font-extrabold text-rose-600 mt-1">
            {droppedTreatments + noShowVisits}
          </p>
        </div>
      </div>

      <ReportsCharts caseData={caseData} statusData={statusData} />
    </div>
  );
}
