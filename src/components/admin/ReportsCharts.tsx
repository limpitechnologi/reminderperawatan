"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, BarChart2, CheckCircle2, PieChart as PieIcon, Stethoscope } from "lucide-react";

interface StatusItem {
  name: string;
  value: number;
}

interface CaseItem {
  name: string;
  count: number;
}

const STATUS_CONFIG: Record<string, { color: string; bg: string; text: string; label: string }> = {
  Hadir: { color: "#10b981", bg: "bg-emerald-50", text: "text-emerald-700", label: "Hadir Tepat Waktu" },
  Terjadwal: { color: "#3b82f6", bg: "bg-blue-50", text: "text-blue-700", label: "Terjadwal Mendatang" },
  "No-Show": { color: "#f43f5e", bg: "bg-rose-50", text: "text-rose-700", label: "Tidak Hadir (No-Show)" },
  Reschedule: { color: "#f59e0b", bg: "bg-amber-50", text: "text-amber-700", label: "Jadwal Ulang" },
};

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  payload: { name: string };
}

function CustomBarTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1">
        <p className="font-bold text-slate-100">{data.payload.name}</p>
        <p className="text-blue-300 font-semibold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-400" />
          <span>Jumlah: {data.value} Kasus</span>
        </p>
      </div>
    );
  }
  return null;
}

function CustomPieTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (active && payload && payload.length) {
    const data = payload[0];
    const name = data.name || "";
    const cfg = STATUS_CONFIG[name] || { color: "#64748b" };
    return (
      <div className="bg-slate-900/95 backdrop-blur-xs text-white p-3 rounded-xl shadow-xl border border-slate-800 text-xs space-y-1">
        <p className="font-bold text-slate-100 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
          <span>{name}</span>
        </p>
        <p className="text-slate-300">
          Total Sesi: <span className="font-bold text-white">{data.value} Kunjungan</span>
        </p>
      </div>
    );
  }
  return null;
}

export function ReportsCharts({
  caseData,
  statusData,
}: {
  caseData: CaseItem[];
  statusData: StatusItem[];
}) {
  const totalVisits = statusData.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Bar Chart: Kunjungan per Kasus Diagnosa */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shrink-0">
                <BarChart2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Distribusi Kasus Diagnosa Endodontik
                </h3>
                <p className="text-[11px] text-slate-400">
                  Frekuensi kasus pulpa yang ditangani pada perawatan saluran akar
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
              {caseData.length} Varian
            </span>
          </div>

          <div className="h-72 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={caseData}
                margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={150}
                  tick={{ fontSize: 11, fill: "#334155" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Bar
                  dataKey="count"
                  fill="#2563eb"
                  radius={[0, 6, 6, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="text-[11px] text-slate-400">Kategori ICD-10 Sp.KG</span>
          <span className="text-[11px] font-semibold text-blue-600">Terbanyak: Pulpitis Irreversibel</span>
        </div>
      </div>

      {/* 2. Donut Chart: Distribusi Status Kunjungan */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                <PieIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Distribusi Status Kunjungan Kontrol
                </h3>
                <p className="text-[11px] text-slate-400">
                  Rasio kehadiran, no-show, dan reschedule seluruh sesi klinis
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
              {totalVisits} Total Sesi
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
            {/* Donut Chart with Center Counter */}
            <div className="sm:col-span-7 h-60 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    cornerRadius={4}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {statusData.map((entry) => {
                      const cfg = STATUS_CONFIG[entry.name] || { color: "#64748b" };
                      return <Cell key={entry.name} fill={cfg.color} />;
                    })}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Center Donut Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {totalVisits}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Total Sesi
                </span>
              </div>
            </div>

            {/* Custom Interactive Legend Cards */}
            <div className="sm:col-span-5 space-y-2">
              {statusData.map((item) => {
                const cfg = STATUS_CONFIG[item.name] || {
                  color: "#64748b",
                  bg: "bg-slate-50",
                  text: "text-slate-700",
                  label: item.name,
                };
                const pct = totalVisits > 0 ? Math.round((item.value / totalVisits) * 100) : 0;

                return (
                  <div
                    key={item.name}
                    className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between transition hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cfg.color }}
                      />
                      <span className="text-xs font-semibold text-slate-700">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{item.value}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-white border border-slate-200/80 text-slate-500 font-mono">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 mt-2">
          <span className="text-[11px] text-slate-400">Parameter Kepatuhan</span>
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Evaluasi Real-Time
          </span>
        </div>
      </div>
    </div>
  );
}
