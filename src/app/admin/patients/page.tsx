import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Eye, Search, UserPlus, Users } from "lucide-react";
import { DeletePatientButton } from "@/components/admin/DeletePatientButton";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdminPatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const { q = "", status = "all" } = await searchParams;
  const query = q.trim().toLowerCase();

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

  const filtered = patients.filter((p) => {
    const t = p.treatments[0];
    if (status === "on-progress" && t?.status !== "ON_PROGRESS") return false;
    if (status === "completed" && t?.status !== "COMPLETED") return false;

    if (!query) return true;
    return (
      p.user.name.toLowerCase().includes(query) ||
      p.noRekamMedis.toLowerCase().includes(query) ||
      p.user.phone.toLowerCase().includes(query) ||
      (t?.diagnosisPulpa.toLowerCase().includes(query) ?? false) ||
      (t?.nomorGigi.toLowerCase().includes(query) ?? false)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Daftar Pasien
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola data pasien, diagnosa PSA, QR Code akses, dan progres kunjungan.
          </p>
        </div>
        <Link
          href="/admin/patients/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pasien Baru
        </Link>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-wrap items-center justify-between gap-3">
        <form method="GET" action="/admin/patients" className="flex items-center gap-2 w-full sm:w-auto flex-1 min-w-0 max-w-md">
          {status !== "all" && <input type="hidden" name="status" value={status} />}
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari nama, No. RM, No. HP, atau nomor gigi..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm transition"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shrink-0 transition"
          >
            Cari
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {[
            { key: "all", label: "Semua" },
            { key: "on-progress", label: "On-Progress" },
            { key: "completed", label: "Selesai" },
          ].map((tab) => {
            const href = `/admin/patients?status=${tab.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
            return (
              <Link
                key={tab.key}
                href={href}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  status === tab.key
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Mobile Cards + Desktop Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Mobile View */}
        <div className="md:hidden divide-y divide-slate-100">
          {filtered.length === 0 ? (
            <div className="px-5 py-12 text-center text-slate-500">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-medium text-sm">
                {q
                  ? `Tidak ditemukan pasien yang cocok dengan "${q}".`
                  : 'Belum ada pasien terdaftar. Klik "Tambah Pasien Baru" untuk memulai.'}
              </p>
            </div>
          ) : (
            filtered.map((p) => {
              const t = p.treatments[0];
              const total = t?.visits.length || 0;
              const done =
                t?.visits.filter(
                  (v) =>
                    v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                    v.statusKehadiran === "HADIR_RESCHEDULE"
                ).length || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <div key={p.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(p.user.name) || "PS"}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 text-sm truncate">{p.user.name}</p>
                        <p className="text-xs text-slate-500">{p.user.phone}</p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        t?.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-700"
                          : t
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {t?.status === "COMPLETED"
                        ? "Selesai"
                        : t
                          ? "On-Progress"
                          : "Belum Terjadwal"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono font-semibold text-slate-700">
                      {p.noRekamMedis}
                    </span>
                    {t ? (
                      <span className="text-slate-600 font-medium">
                        {t.diagnosisPulpa} • Gigi {t.nomorGigi}
                      </span>
                    ) : (
                      <span className="text-slate-400">Belum ada rencana PSA</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          t?.status === "COMPLETED" ? "bg-emerald-500" : "bg-blue-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600 shrink-0">
                      {done}/{total} Kunjungan
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/admin/patients/${p.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-sm transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Detail Pasien
                    </Link>
                    <DeletePatientButton
                      patientId={p.id}
                      patientName={p.user.name}
                      noRekamMedis={p.noRekamMedis}
                    />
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
                <th className="px-5 py-3.5">Pasien</th>
                <th className="px-5 py-3.5">No. RM</th>
                <th className="px-5 py-3.5">Diagnosa &amp; Gigi</th>
                <th className="px-5 py-3.5">Progres Kunjungan</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium">
                      {q
                        ? `Tidak ditemukan pasien yang cocok dengan "${q}".`
                        : 'Belum ada pasien terdaftar. Klik "Tambah Pasien Baru" untuk memulai.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const t = p.treatments[0];
                  const total = t?.visits.length || 0;
                  const done =
                    t?.visits.filter(
                      (v) =>
                        v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
                        v.statusKehadiran === "HADIR_RESCHEDULE"
                    ).length || 0;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(p.user.name) || "PS"}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{p.user.name}</p>
                            <p className="text-xs text-slate-500">{p.user.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-xs font-semibold text-slate-700 whitespace-nowrap">
                          {p.noRekamMedis}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {t ? (
                          <div>
                            <p className="font-semibold text-slate-800">{t.diagnosisPulpa}</p>
                            <p className="text-xs text-slate-500">
                              {t.diagnosisApikal} • Gigi {t.nomorGigi} ({t.kodeIcd})
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-xs">Belum ada rencana PSA</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                t?.status === "COMPLETED" ? "bg-emerald-500" : "bg-blue-600"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-600">
                            {done}/{total}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            t?.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-700"
                              : t
                                ? "bg-blue-100 text-blue-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {t?.status === "COMPLETED"
                            ? "Selesai"
                            : t
                              ? "On-Progress"
                              : "Belum Terjadwal"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/patients/${p.id}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-sm whitespace-nowrap transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Detail
                          </Link>
                          <DeletePatientButton
                            patientId={p.id}
                            patientName={p.user.name}
                            noRekamMedis={p.noRekamMedis}
                          />
                        </div>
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
