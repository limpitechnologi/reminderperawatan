import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  MessageSquare,
  QrCode,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalPatients,
    todayVisitsList,
    onProgressCount,
    completedTreatments,
    overdueVisits,
    recentPatients,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.visit.findMany({
      where: { jadwalKontrol: { gte: startOfDay, lt: endOfDay } },
      include: {
        treatment: {
          include: {
            patient: { include: { user: true } },
          },
        },
      },
      orderBy: { jadwalKontrol: "asc" },
    }),
    prisma.treatment.count({ where: { status: "ON_PROGRESS" } }),
    prisma.treatment.count({ where: { status: "COMPLETED" } }),
    prisma.visit.findMany({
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
      take: 6,
    }),
    prisma.patient.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        treatments: {
          take: 1,
          orderBy: { createdAt: "desc" },
        },
      },
    }),
  ]);

  const moreThan7Days = overdueVisits.filter((v) => v.jadwalKontrol < sevenDaysAgo);
  const lessThan7Days = overdueVisits.filter((v) => v.jadwalKontrol >= sevenDaysAgo);

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 sm:p-7 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Poli Konservasi Gigi (Sp.KG)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Selamat Bertugas, drg. Andi Pratama, Sp.KG
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Monitoring jadwal kontrol saluran akar, kepatuhan pasien, dan evaluasi medikasi intrakanal secara real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/patients/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Pasien Baru</span>
            </Link>
            <Link
              href="/admin/monitoring"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Monitoring PSA</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Pasien */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-2xs hover:border-blue-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Pasien PSA
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {totalPatients}
            </span>
            <span className="text-xs font-medium text-slate-400">pasien</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Terdaftar di sistem</span>
            <Link href="/admin/patients" className="font-semibold text-blue-600 hover:underline flex items-center gap-0.5 text-xs">
              Lihat <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Kunjungan Hari Ini */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-2xs hover:border-sky-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Jadwal Hari Ini
            </span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <CalendarClock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {todayVisitsList.length}
            </span>
            <span className="text-xs font-medium text-slate-400">kunjungan</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            {todayVisitsList.length > 0 ? (
              <span className="text-sky-700 font-semibold flex items-center gap-1.5 text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" /> Perlu dilayani
              </span>
            ) : (
              <span className="text-slate-400 text-[11px]">Semua terlayani</span>
            )}
            <span className="text-slate-400 font-mono text-[10px]">Hari Ini</span>
          </div>
        </div>

        {/* Pasien On-Progress */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-2xs hover:border-amber-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              PSA On-Progress
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-blue-600 tracking-tight">
              {onProgressCount}
            </span>
            <span className="text-xs font-medium text-slate-400">kasus aktif</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Tahap preparasi/medikasi</span>
            <Link href="/admin/monitoring" className="font-semibold text-amber-700 hover:underline flex items-center gap-0.5 text-xs">
              Monitor <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Perawatan Selesai */}
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-2xs hover:border-emerald-200 transition">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Kasus Selesai
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 tracking-tight">
              {completedTreatments}
            </span>
            <span className="text-xs font-semibold text-emerald-600">Obturasi</span>
          </div>
          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span className="text-[11px] text-slate-400">Restorasi tuntas</span>
            <span className="font-semibold text-emerald-600 text-xs">100% Sukses</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Schedule & Risk, Right Clinical Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Jadwal Kunjungan Hari Ini */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">Jadwal Pasien Hari Ini</h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                    {todayVisitsList.length} Pasien
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Daftar kunjungan kontrol dan prosedur PSA yang terjadwal untuk hari ini.
                </p>
              </div>

              <Link
                href="/admin/monitoring"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline flex items-center gap-1"
              >
                Lihat Kalender <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-5">
              {todayVisitsList.length === 0 ? (
                <div className="py-10 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <CalendarCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Tidak ada jadwal kunjungan untuk hari ini
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5 max-w-sm mx-auto">
                      Semua pasien telah terlayani atau tidak ada kontrol yang dijadwalkan pada hari ini.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {todayVisitsList.map((v) => (
                    <div
                      key={v.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 p-2.5 rounded-xl transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200/80 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                          #{v.treatment.nomorGigi}
                        </div>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-xs">
                              {v.treatment.patient.user.name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              RM: {v.treatment.patient.noRekamMedis}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">
                            <span className="font-semibold text-blue-700">Kunjungan #{v.kunjunganKe}:</span>{" "}
                            {v.fokusPerawatan}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Diagnosa: {v.treatment.diagnosisPulpa} • {v.treatment.diagnosisApikal}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <Link
                          href={`/admin/patients/${v.treatment.patientId}`}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition whitespace-nowrap"
                        >
                          Buka Rekam Medis
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Alert & Risiko Keterlambatan Pasien (Overdue) */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">Perhatian &amp; Follow-Up Kepatuhan</h2>
                  {overdueVisits.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/80">
                      {overdueVisits.length} Pasien
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pasien yang belum hadir pada jadwal kontrol dan berisiko mengalami kebocoran tambalan sementara.
                </p>
              </div>

              <Link
                href="/admin/notifications"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
              >
                Pusat Follow-Up
              </Link>
            </div>

            <div className="p-5 space-y-3.5">
              {/* Alert Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-900">Terlewat 1–7 Hari ({lessThan7Days.length} Pasien)</p>
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      Kirimkan reminder WhatsApp sebelum medikasi Ca(OH)₂ habis.
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/70 flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-rose-900">Kritis: Terlewat &gt; 7 Hari ({moreThan7Days.length} Pasien)</p>
                    <p className="text-[11px] text-rose-700 mt-0.5">
                      Risiko kebocoran koronal dan reinfeksi saluran akar tinggi.
                    </p>
                  </div>
                </div>
              </div>

              {/* Overdue Patients List */}
              {overdueVisits.length === 0 ? (
                <div className="py-4 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Hebat! Tidak ada pasien yang melewati jadwal kontrol saat ini.</span>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {overdueVisits.map((v) => {
                    const daysLate = Math.floor(
                      (now.getTime() - new Date(v.jadwalKontrol).getTime()) / (24 * 60 * 60 * 1000)
                    );
                    const isSevere = daysLate >= 7;

                    return (
                      <div key={v.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 text-xs">
                              {v.treatment.patient.user.name}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              (RM: {v.treatment.patient.noRekamMedis})
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                isSevere
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              Terlewat {daysLate} hari
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            Kunjungan #{v.kunjunganKe} • Gigi #{v.treatment.nomorGigi} • {v.fokusPerawatan}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Link
                            href={`/admin/patients/${v.treatment.patientId}`}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition whitespace-nowrap"
                          >
                            Detail
                          </Link>
                          {v.treatment.patient.user.phone && (
                            <a
                              href={`https://wa.me/${v.treatment.patient.user.phone.replace(/^0/, "62")}?text=${encodeURIComponent(
                                `Halo ${v.treatment.patient.user.name}, ini pengingat dari SmileCare untuk kontrol perawatan saluran akar gigi Anda yang sudah melewati jadwal.`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition flex items-center gap-1 whitespace-nowrap"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>Hubungi WA</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (4 cols) - Clinical Shortcuts & Quick Info */}
        <div className="lg:col-span-4 space-y-6">
          {/* Aksi Cepat Klinis */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs p-5 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Aksi Cepat Dokter
            </h3>
            <div className="space-y-2">
              <Link
                href="/admin/patients/new"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50/70 border border-slate-200/70 hover:border-blue-200 text-slate-800 hover:text-blue-900 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Registrasi Pasien PSA</p>
                    <p className="text-[10px] text-slate-400">Input rekam medis &amp; gigi</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/admin/monitoring"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-slate-800 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Jadwal &amp; Kalender</p>
                    <p className="text-[10px] text-slate-400">Monitoring kehadiran berkala</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/admin/reports"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-slate-800 transition group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold">Laporan &amp; Ekspor</p>
                    <p className="text-[10px] text-slate-400">Statistik kepatuhan PSA</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

          {/* Pasien Terdaftar Terakhir */}
          <div className="rounded-2xl bg-white border border-slate-200/80 shadow-2xs p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Pasien Terdaftar Baru
              </h3>
              <Link href="/admin/patients" className="text-xs font-semibold text-blue-600 hover:underline">
                Lihat Semua
              </Link>
            </div>

            {recentPatients.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-3">Belum ada pasien</p>
            ) : (
              <div className="space-y-2">
                {recentPatients.map((p) => {
                  const t = p.treatments[0];
                  return (
                    <Link
                      key={p.id}
                      href={`/admin/patients/${p.id}`}
                      className="block p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 transition"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 truncate">{p.user.name}</p>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{p.noRekamMedis}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {t ? `Gigi #${t.nomorGigi} • ${t.diagnosisPulpa}` : "Belum ada tindakan"}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
