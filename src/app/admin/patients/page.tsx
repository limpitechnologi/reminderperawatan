import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Eye, QrCode, UserPlus } from "lucide-react";

export default async function AdminPatientsPage() {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Daftar Pasien</h1>
          <p className="text-sm text-slate-500">
            Kelola data pasien, diagnosa PSA, QR Code akses, dan progres kunjungan.
          </p>
        </div>
        <Link
          href="/admin/patients/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-sm transition"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pasien Baru
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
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
              {patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Belum ada pasien terdaftar. Klik &ldquo;Tambah Pasien Baru&rdquo; untuk memulai.
                  </td>
                </tr>
              ) : (
                patients.map((p) => {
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
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{p.user.name}</p>
                        <p className="text-xs text-slate-500">{p.user.phone}</p>
                      </td>
                      <td className="px-5 py-4 font-mono text-xs text-slate-700">
                        {p.noRekamMedis}
                      </td>
                      <td className="px-5 py-4">
                        {t ? (
                          <div>
                            <p className="font-medium text-slate-800">{t.diagnosisPulpa}</p>
                            <p className="text-xs text-slate-500">
                              {t.diagnosisApikal} • Gigi {t.nomorGigi} ({t.kodeIcd})
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            {done}/{total}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                            t?.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {t?.status === "COMPLETED" ? "Selesai" : "On-Progress"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/patients/${p.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail &amp; <QrCode className="w-3.5 h-3.5" />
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
