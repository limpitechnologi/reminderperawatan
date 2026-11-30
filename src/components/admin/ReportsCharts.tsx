"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const PIE_COLORS = ["#10b981", "#2563eb", "#f43f5e", "#f59e0b"];

export function ReportsCharts({
  caseData,
  statusData,
}: {
  caseData: Array<{ name: string; count: number }>;
  statusData: Array<{ name: string; value: number }>;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 min-w-0">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Kunjungan per Kasus</h3>
          <p className="text-xs text-slate-500">Distribusi jumlah perawatan berdasarkan diagnosis pulpa</p>
        </div>
        <div className="h-64 sm:h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={caseData} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="name"
                interval={0}
                tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 12)}…` : v)}
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" name="Jumlah Kasus" fill="#2563eb" radius={[8, 8, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-6 min-w-0">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">Status Pasien</h3>
          <p className="text-xs text-slate-500">Proporsi status kehadiran seluruh kunjungan kontrol</p>
        </div>
        <div className="h-72 sm:h-80 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="42%"
                innerRadius="44%"
                outerRadius="72%"
                paddingAngle={3}
              >
                {statusData.map((entry, idx) => (
                  <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
                  fontSize: "12px",
                }}
              />
              <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: "11px", paddingTop: "8px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
