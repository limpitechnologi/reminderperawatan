import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ReportsCharts } from "@/components/admin/ReportsCharts";
import { AlertCircle, CheckCircle2, Clock, Download, Filter } from "lucide-react";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { from, to } = await searchParams;

  const fromDate = from ? new Date(`${from}T00:00:00`) : undefined;
  const toDate = to ? new Date(`${to}T23:59:59.999`) : undefined;

  const visitWhere =
    fromDate || toDate
      ? {
          jadwalKontrol: {
            ...(fromDate ? { gte: fromDate } : {}),
            ...(toDate ? { lte: toDate } : {}),
          },
        }
      : undefined;

  const [treatments, visits] = await Promise.all([
    prisma.treatment.findMany({
      where:
        fromDate || toDate
          ? {
              visits: {
                some: visitWhere,
              },
            }
          : undefined,
    }),
    prisma.visit.findMany({
      where: visitWhere,
    }),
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
    { name: "Selesai", value: attendedVisits },
    { name: "Terjadwal", value: scheduledVisits },
    { name: "Tidak Hadir", value: noShowVisits },
    { name: "Reschedule", value: rescheduleVisits },
  ];

  const exportParams = new URLSearchParams();
  if (from) exportParams.set("from", from);
  if (to) exportParams.set("to", to);
  const querySuffix = exportParams.toString() ? `&${exportParams.toString()}` : "";

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (complianceRate / 100) * circumference;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Laporan &amp; Evaluasi</h1>
          <p className="text-sm text-slate-500">
            Rekap kepatuhan kunjungan pasien PSA, jumlah pasien selesai, dan ekspor data siap olah SPSS.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/admin/export?format=xlsx${querySuffix}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export .XLSX
          </a>
          <a
            href={`/api/admin/export?format=csv${querySuffix}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-sm"
          >
            <Download className="w-4 h-4" />
            Export .CSV
          </a>
        </div>
      </div>

      {/* Filter Tanggal */}
      <form
        method="GET"
        action="/admin/reports"
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 grid grid-cols-1 sm:flex sm:flex-wrap sm:items-end gap-3"
      >
        <div className="w-full sm:w-auto min-w-0">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
            Dari Tanggal
          </label>
          <input
            type="date"
            name="from"
            defaultValue={from || ""}
            className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <div className="w-full sm:w-auto min-w-0">
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
            Sampai Tanggal
          </label>
          <input
            type="date"
            name="to"
            defaultValue={to || ""}
            className="w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
        >
          <Filter className="w-4 h-4 shrink-0" />
          Terapkan
        </button>
        {(from || to) && (
          <Link
            href="/admin/reports"
            className="w-full sm:w-auto text-center px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Reset
          </Link>
        )}
      </form>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 uppercase">Tingkat Kepatuhan</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-1">{complianceRate}%</p>
          </div>
          <svg className="w-12 h-12 -rotate-90 shrink-0" viewBox="0 0 48 48">
            <circle
              cx="24"
              cy="24"
              r={radius}
              stroke="#e2e8f0"
              strokeWidth="5"
              fill="none"
            />
            <circle
              cx="24"
              cy="24"
              r={radius}
              stroke="#10b981"
              strokeWidth="5"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 uppercase">Pasien Selesai</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">{completedTreatments}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 uppercase">Pasien On-Progress</p>
            <p className="text-3xl font-extrabold text-amber-600 mt-1">{onProgressTreatments}</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500 uppercase">Pasien Tidak Selesai</p>
            <p className="text-3xl font-extrabold text-rose-600 mt-1">
              {droppedTreatments + noShowVisits}
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      <ReportsCharts caseData={caseData} statusData={statusData} />
    </div>
  );
}
