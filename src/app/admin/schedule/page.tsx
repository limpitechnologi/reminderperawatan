import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CalendarDays, Plus } from "lucide-react";

const STATUS_STYLE: Record<string, { label: string; cls: string }> = {
  HADIR_TEPAT_WAKTU: { label: "Selesai", cls: "bg-emerald-100 text-emerald-700" },
  HADIR_RESCHEDULE: { label: "Selesai (Reschedule)", cls: "bg-teal-100 text-teal-700" },
  TERJADWAL: { label: "Terjadwal", cls: "bg-blue-100 text-blue-700" },
  RESCHEDULE: { label: "Reschedule", cls: "bg-amber-100 text-amber-700" },
  NO_SHOW: { label: "Belum / Tidak Hadir", cls: "bg-rose-100 text-rose-700" },
};

export default async function AdminSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const { filter = "all" } = await searchParams;
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

  const visits = await prisma.visit.findMany({
    include: {
      treatment: {
        include: {
          patient: { include: { user: true } },
        },
      },
    },
    orderBy: { jadwalKontrol: "asc" },
  });

  const filtered = visits.filter((v) => {
    if (filter === "today") {
      return v.jadwalKontrol >= startOfDay && v.jadwalKontrol < endOfDay;
    }
    if (filter === "upcoming") {
      return v.statusKehadiran === "TERJADWAL" && v.jadwalKontrol >= startOfDay;
    }
    if (filter === "completed") {
      return (
        v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
        v.statusKehadiran === "HADIR_RESCHEDULE"
      );
    }
    return true;
  });

  const counts = {
    all: visits.length,
    today: visits.filter((v) => v.jadwalKontrol >= startOfDay && v.jadwalKontrol < endOfDay).length,
    upcoming: visits.filter((v) => v.statusKehadiran === "TERJADWAL" && v.jadwalKontrol >= startOfDay).length,
    completed: visits.filter(
      (v) => v.statusKehadiran === "HADIR_TEPAT_WAKTU" || v.statusKehadiran === "HADIR_RESCHEDULE"
    ).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Jadwal Kunjungan
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola jadwal kontrol seluruh pasien PSA dan pantau status setiap kunjungan.
          </p>
        </div>
        <Link
          href="/admin/patients/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          Tambah Pasien &amp; Jadwal
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { key: "all", label: `Semua (${counts.all})` },
          { key: "today", label: `Hari Ini (${counts.today})` },
          { key: "upcoming", label: `Terjadwal (${counts.upcoming})` },
          { key: "completed", label: `Selesai (${counts.completed})` },
        ].map((item) => (
          <Link
            key={item.key}
            href={`/admin/schedule?filter=${item.key}`}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
              filter === item.key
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
              <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="font-medium text-sm">Belum ada jadwal kunjungan pada kategori ini.</p>
            </div>
          ) : (
            filtered.map((v) => {
              const patient = v.treatment.patient;
              const st = STATUS_STYLE[v.statusKehadiran] || {
                label: v.statusKehadiran,
                cls: "bg-slate-100 text-slate-700",
              };
              return (
                <div key={v.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold whitespace-nowrap">
                      Kunjungan {v.kunjunganKe}
                    </span>
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${st.cls}`}>
                      {st.label}
                    </span>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{patient.user.name}</p>
                    <p className="text-xs text-slate-500">
                      {v.treatment.diagnosisPulpa} • Gigi {v.treatment.nomorGigi}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div className="text-slate-600">
                      <span className="font-semibold text-slate-800">
                        {v.jadwalKontrol.toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>{" "}
                      •{" "}
                      {v.jadwalKontrol.toLocaleTimeString("id-ID", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <Link
                      href={`/admin/patients/${patient.id}`}
                      className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap transition"
                    >
                      Lihat / Ubah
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
                <th className="px-5 py-3.5">Kunjungan</th>
                <th className="px-5 py-3.5">Pasien</th>
                <th className="px-5 py-3.5">Tanggal</th>
                <th className="px-5 py-3.5">Tindakan</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-medium">Belum ada jadwal kunjungan pada kategori ini.</p>
                  </td>
                </tr>
              ) : (
                filtered.map((v) => {
                  const patient = v.treatment.patient;
                  const st = STATUS_STYLE[v.statusKehadiran] || {
                    label: v.statusKehadiran,
                    cls: "bg-slate-100 text-slate-700",
                  };
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-xs font-bold whitespace-nowrap">
                          Kunjungan {v.kunjunganKe}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-slate-900">{patient.user.name}</p>
                        <p className="text-xs text-slate-500">
                          {v.treatment.diagnosisPulpa} • Gigi {v.treatment.nomorGigi}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-700 whitespace-nowrap">
                        <p className="font-semibold">
                          {v.jadwalKontrol.toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <p className="text-xs text-slate-400">
                          {v.jadwalKontrol.toLocaleTimeString("id-ID", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-slate-700 font-medium">{v.fokusPerawatan}</td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${st.cls}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/admin/patients/${patient.id}`}
                          className="inline-flex items-center px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap transition"
                        >
                          Lihat / Ubah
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
