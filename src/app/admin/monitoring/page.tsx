import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ClipboardCheck } from "lucide-react";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdminMonitoringPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = "all" } = await searchParams;

  const patients = await prisma.patient.findMany({
    include: {
      user: true,
      treatments: {
        orderBy: { createdAt: "desc" },
        include: { visits: true },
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
          (v.statusKehadiran === "TERJADWAL" || v.statusKehadiran === "RESCHEDULE") &&
          v.jadwalKontrol < now
      ) || false;

    let displayStatus = "On-Progress";
    if (t?.status === "COMPLETED") displayStatus = "Selesai";
    else if (hasNoShow) displayStatus = "Tidak Hadir";
    else if (isOverdue) displayStatus = "Terlambat";

    return { p, t, total, done, hasNoShow, displayStatus };
  });

  const counts = {
    all: rows.length,
    onProgress: rows.filter((r) => r.t?.status === "ON_PROGRESS").length,
    completed: rows.filter((r) => r.t?.status === "COMPLETED").length,
    noShow: rows.filter((r) => r.hasNoShow).length,
  };

  const filtered = rows.filter((r) => {
    if (tab === "on-progress") return r.t?.status === "ON_PROGRESS";
    if (tab === "completed") return r.t?.status === "COMPLETED";
    if (tab === "no-show") return r.hasNoShow;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Monitoring Pasien
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Melihat progres kehadiran pasien secara real-time dan mencatat hasil setiap kunjungan.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `Semua (${counts.all})` },
          { key: "on-progress", label: `On-Progress (${counts.onProgress})` },
          { key: "completed", label: `Selesai (${counts.completed})` },
          { key: "no-show", label: `Tidak Hadir (${counts.noShow})` },
        ].map((item) => (
          <Link
            key={item.key}
            href={`/admin/monitoring?tab=${item.key}`}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              tab === item.key
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="px-5 py-12 text-center text-slate-500">
              <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-medium text-sm">Tidak ada data pasien pada kategori ini.</p>
            </div>
          ) : (
            filtered.map(({ p, t, total, done, displayStatus }) => {
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const badgeClass =
                displayStatus === "Selesai"
                  ? "bg-emerald-100 text-emerald-700"
                  : displayStatus === "Tidak Hadir"
                    ? "bg-rose-100 text-rose-700"
                    : displayStatus === "Terlambat"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-blue-100 text-blue-700";
              const barClass =
                displayStatus === "Tidak Hadir"
                  ? "bg-rose-400"
                  : displayStatus === "Terlambat"
                    ? "bg-amber-500"
                    : "bg-emerald-500";
              const actionLabel = displayStatus === "Terlambat" ? "Ubah" : "Lihat";

              return (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(p.user.name) || "PS"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">{p.user.name}</p>
                        <p className="text-[11px] font-mono text-slate-400">{p.noRekamMedis}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${badgeClass}`}>
                      {displayStatus}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-medium">
                    {t ? `${t.diagnosisPulpa} (${t.nomorGigi})` : "-"}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-bold text-slate-600 shrink-0">
                        {done}/{total}
                      </span>
                    </div>
                    <Link
                      href={`/admin/patients/${p.id}`}
                      className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white shrink-0 transition"
                    >
                      {actionLabel}
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50/90 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="px-5 py-3.5">Nama Pasien</th>
                <th className="px-5 py-3.5">Kasus</th>
                <th className="px-5 py-3.5">Progres</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                    <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium">Tidak ada data pasien pada kategori ini.</p>
                  </td>
                </tr>
              ) : (
                filtered.map(({ p, t, total, done, displayStatus }) => {
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                  const badgeClass =
                    displayStatus === "Selesai"
                      ? "bg-emerald-100 text-emerald-700"
                      : displayStatus === "Tidak Hadir"
                        ? "bg-rose-100 text-rose-700"
                        : displayStatus === "Terlambat"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-blue-100 text-blue-700";
                  const barClass =
                    displayStatus === "Tidak Hadir"
                      ? "bg-rose-400"
                      : displayStatus === "Terlambat"
                        ? "bg-amber-500"
                        : "bg-emerald-500";
                  const actionLabel = displayStatus === "Terlambat" ? "Ubah" : "Lihat";
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(p.user.name) || "PS"}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{p.user.name}</p>
                            <p className="text-[11px] font-mono text-slate-400">{p.noRekamMedis}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 font-medium">
                        {t ? `${t.diagnosisPulpa} (${t.nomorGigi})` : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-28 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barClass}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600">
                            {done}/{total}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${badgeClass}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/patients/${p.id}`}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap transition"
                        >
                          {actionLabel}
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
