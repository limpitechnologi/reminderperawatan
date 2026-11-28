import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import {
  AlertTriangle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  MessageCircle,
  Sparkles,
} from "lucide-react";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
} = {}) {
  await searchParams;
  const now = new Date();
  const visits = await prisma.visit.findMany({
    where: {
      statusKehadiran: { in: ["TERJADWAL", "NO_SHOW", "RESCHEDULE"] },
      jadwalKontrol: { lt: now },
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

  const totalOverdue = visits.length;
  const noShowCount = visits.filter((v) => v.statusKehadiran === "NO_SHOW").length;
  const overdueCount = visits.filter((v) => v.statusKehadiran === "TERJADWAL").length;

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Poli Konservasi Gigi (Sp.KG)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Pusat Notifikasi &amp; Tindak Lanjut
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Daftar pasien yang belum hadir atau melewati jadwal kontrol medikasi intrakanal untuk segera dihubungi via WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/monitoring"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Ke Halaman Monitoring</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Perlu Tindak Lanjut */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-rose-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Tindak Lanjut
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-rose-600 tracking-tight">
              {totalOverdue}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Perlu Dihubungi Dokter</span>
            <span className="font-semibold text-rose-600 text-xs">Prioritas</span>
          </div>
        </div>

        {/* Pasien No-Show */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-amber-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Status No-Show
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600 tracking-tight">
              {noShowCount}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Tidak Hadir di Jadwal</span>
            <span className="font-semibold text-amber-600 text-xs">Follow-Up</span>
          </div>
        </div>

        {/* Melewati Jadwal */}
        <div className="rounded-2xl bg-white p-4.5 border border-slate-200/80 shadow-2xs hover:border-blue-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Melewati Jadwal Terjadwal
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
              {overdueCount}
            </span>
            <span className="text-xs font-medium text-slate-400">sesi</span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Belum Verifikasi Kehadiran</span>
            <span className="font-semibold text-blue-600 text-xs">Konfirmasi</span>
          </div>
        </div>
      </div>

      {/* Main Table Container Card - Perfectly Proportioned Without Overflow Clipping */}
      <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Card Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Daftar Pasien Memerlukan Follow-Up
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                {visits.length} Pasien
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pasien dengan status no-show atau belum konfirmasi kehadiran melewati jadwal kontrol PSA.
            </p>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Evaluasi kepatuhan medikasi intrakanal (optimal 7–14 hari)
          </div>
        </div>

        {/* Enterprise Data Table - Balanced Widths to Avoid Horizontal Scrolling */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
              <tr>
                <th className="py-3 px-3 sm:px-4">Pasien &amp; Kontak</th>
                <th className="py-3 px-3">No. Rekam Medis</th>
                <th className="py-3 px-3">Elemen Gigi &amp; Kasus</th>
                <th className="py-3 px-3 sm:px-4">Jadwal Kontrol Terlewat</th>
                <th className="py-3 px-3">Status Kehadiran</th>
                <th className="py-3 px-3 sm:px-4 text-right">Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div className="text-sm font-bold text-slate-800">
                      Seluruh Pasien Terjadwal Hadir Tepat Waktu
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Tidak ada pasien yang melewati jadwal kontrol atau berstatus no-show saat ini.
                    </p>
                  </td>
                </tr>
              ) : (
                visits.map((v) => {
                  const patient = v.treatment.patient;
                  const initials = patient.user.name
                    .replace(/drg\.|S\.T\.|S\.Ked|,/g, "")
                    .trim()
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase();

                  const msg = `Halo ${patient.user.name}, kami dari klinik SmileCare Sp.KG mengingatkan jadwal kontrol perawatan saluran akar gigi #${v.treatment.nomorGigi} ke-${v.kunjunganKe} (${v.fokusPerawatan}) pada ${v.jadwalKontrol.toLocaleDateString("id-ID")}. Mohon konfirmasi kehadiran atau ajukan reschedule jika berhalangan. Terima kasih.`;
                  const waUrl = buildWhatsAppLink(patient.user.phone, msg);

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Pasien & Kontak */}
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex items-center gap-2 max-w-[180px]">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs flex items-center justify-center shrink-0 border border-rose-100">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-xs truncate hover:text-blue-600 transition">
                              <Link href={`/admin/patients/${patient.id}`}>{patient.user.name}</Link>
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">
                              {patient.user.phone || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* No. Rekam Medis (Dedicated column, never wraps!) */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-block font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200/80 whitespace-nowrap">
                          {patient.noRekamMedis}
                        </span>
                      </td>

                      {/* Elemen Gigi & Kasus */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 max-w-[170px]">
                          <span className="font-mono text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/80 px-1.5 py-0.2 rounded shrink-0">
                            #{v.treatment.nomorGigi}
                          </span>
                          <span className="font-semibold text-slate-800 text-xs truncate" title={v.treatment.diagnosisPulpa}>
                            {v.treatment.diagnosisPulpa}
                          </span>
                        </div>
                      </td>

                      {/* Jadwal Kontrol Terlewat */}
                      <td className="py-3 px-3 sm:px-4">
                        <div className="flex items-center gap-1.5 text-slate-800 font-medium whitespace-nowrap">
                          <CalendarClock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {v.jadwalKontrol.toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 max-w-[180px] truncate" title={`Sesi Ke-${v.kunjunganKe} (${v.fokusPerawatan})`}>
                          Sesi Ke-{v.kunjunganKe} • {v.fokusPerawatan}
                        </div>
                      </td>

                      {/* Status Kehadiran */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                          {v.statusKehadiran === "NO_SHOW" ? "Tidak Hadir (No-Show)" : "Melewati Jadwal"}
                        </span>
                      </td>

                      {/* Tindak Lanjut Aksi */}
                      <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <Link
                            href={`/admin/patients/${patient.id}`}
                            title="Detail Rekam Medis"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 transition shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </Link>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Reminder WA</span>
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
