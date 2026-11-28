import Link from "next/link";
import { prisma } from "@/lib/prisma";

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
          v.statusKehadiran === "TERJADWAL" && v.jadwalKontrol < new Date()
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
        <h1 className="text-2xl font-extrabold text-slate-900">Monitoring Pasien</h1>
        <p className="text-sm text-slate-500">
          Pantau progres kehadiran pasien secara real-time untuk setiap rencana perawatan PSA.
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
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === item.key
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-5 py-3.5">Nama Pasien</th>
                <th className="px-5 py-3.5">Kasus / Diagnosa</th>
                <th className="px-5 py-3.5">Progres</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-500">
                    Tidak ada data pasien pada kategori ini.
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
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4 font-bold text-slate-900">{p.user.name}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {t ? `${t.diagnosisPulpa} (${t.nomorGigi})` : "-"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-28 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            {done}/{total}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeClass}`}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/patients/${p.id}`}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                          Lihat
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
