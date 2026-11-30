import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { Bell, CheckCircle2, MessageCircle } from "lucide-react";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = "follow-up" } = await searchParams;
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const visits = await prisma.visit.findMany({
    where: {
      OR: [
        { statusKehadiran: "NO_SHOW" },
        {
          statusKehadiran: { in: ["TERJADWAL", "RESCHEDULE"] },
          jadwalKontrol: { lt: now },
        },
      ],
    },
    include: {
      treatment: {
        include: {
          patient: { include: { user: true } },
        },
      },
    },
    orderBy: { jadwalKontrol: "asc" },
  });

  const belumHadirList = visits.filter(
    (v) => v.statusKehadiran === "NO_SHOW" || v.jadwalKontrol >= sevenDaysAgo
  );
  const melewatiJadwalList = visits.filter((v) => v.jadwalKontrol < sevenDaysAgo);

  const displayed =
    tab === "belum-hadir"
      ? belumHadirList
      : tab === "melewati-jadwal"
        ? melewatiJadwalList
        : visits;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Notifikasi Pasien
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Daftar pasien yang belum hadir atau melewati jadwal kontrol untuk dilakukan follow up.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-xs font-bold text-slate-700 shadow-sm">
          <Bell className="w-4 h-4 text-amber-500" />
          {visits.length} Perlu Tindak Lanjut
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "follow-up", label: `Perlu Follow Up (${visits.length})` },
          { key: "belum-hadir", label: `Belum Hadir (${belumHadirList.length})` },
          { key: "melewati-jadwal", label: `Melewati Jadwal (${melewatiJadwalList.length})` },
        ].map((item) => (
          <Link
            key={item.key}
            href={`/admin/notifications?tab=${item.key}`}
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
          {displayed.length === 0 ? (
            <div className="px-5 py-12 text-center text-slate-500">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
              <p className="font-medium text-sm">
                Semua pasien terjadwal hadir sesuai rencana pada kategori ini.
              </p>
            </div>
          ) : (
            displayed.map((v) => {
              const patient = v.treatment.patient;
              const msg = `Halo ${patient.user.name}, kami dari klinik SmileCare mengingatkan jadwal kontrol PSA ke-${v.kunjunganKe} (${v.fokusPerawatan}) pada ${v.jadwalKontrol.toLocaleDateString("id-ID")}. Mohon konfirmasi kehadiran Anda.`;
              const waUrl = buildWhatsAppLink(patient.user.phone, msg);
              const isOver7Days = v.jadwalKontrol < sevenDaysAgo;

              return (
                <div key={v.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-rose-50 border border-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {getInitials(patient.user.name) || "PS"}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/patients/${patient.id}`}
                          className="font-bold text-slate-900 hover:text-blue-600 text-sm block truncate transition"
                        >
                          {patient.user.name}
                        </Link>
                        <p className="text-xs text-slate-500">{patient.user.phone}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 ${
                        isOver7Days
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {isOver7Days ? "Melewati Jadwal" : "Belum Hadir"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="font-medium">
                      {v.treatment.diagnosisPulpa} • Kunjungan {v.kunjunganKe}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href={`/admin/patients/${patient.id}`}
                      className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
                    >
                      Detail Pasien
                    </Link>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      Hubungi WA
                    </a>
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
                <th className="px-5 py-3.5">Jadwal</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-500">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                    <p className="font-medium">
                      Semua pasien terjadwal hadir sesuai rencana pada kategori ini.
                    </p>
                  </td>
                </tr>
              ) : (
                displayed.map((v) => {
                  const patient = v.treatment.patient;
                  const msg = `Halo ${patient.user.name}, kami dari klinik SmileCare mengingatkan jadwal kontrol PSA ke-${v.kunjunganKe} (${v.fokusPerawatan}) pada ${v.jadwalKontrol.toLocaleDateString("id-ID")}. Mohon konfirmasi kehadiran Anda.`;
                  const waUrl = buildWhatsAppLink(patient.user.phone, msg);
                  const isOver7Days = v.jadwalKontrol < sevenDaysAgo;

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-rose-50 border border-rose-100 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(patient.user.name) || "PS"}
                          </div>
                          <div>
                            <Link
                              href={`/admin/patients/${patient.id}`}
                              className="font-bold text-slate-900 hover:text-blue-600 transition"
                            >
                              {patient.user.name}
                            </Link>
                            <p className="text-xs text-slate-500">{patient.user.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700 font-medium">
                        {v.treatment.diagnosisPulpa}
                        <p className="text-xs text-slate-400">Kunjungan {v.kunjunganKe}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700 font-medium whitespace-nowrap">
                        {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                            isOver7Days
                              ? "bg-rose-100 text-rose-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {isOver7Days ? "Melewati Jadwal" : "Belum Hadir"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/patients/${patient.id}`}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap transition"
                          >
                            Detail
                          </Link>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm whitespace-nowrap transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            Hubungi
                          </a>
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
