import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import {
  Bell,
  BellRing,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  MessageCircle,
  Sparkles,
} from "lucide-react";

type FilterKey = "all" | "pending" | "sent";

function normalizeFilter(raw?: string): FilterKey {
  if (raw === "pending" || raw === "sent") return raw;
  return "all";
}

export default async function PasienNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const resolvedParams = await searchParams;
  const activeFilter = normalizeFilter(resolvedParams.status);

  const reminders = await prisma.reminder.findMany({
    where: {
      visit: {
        treatment: { patientId: session.patientId },
      },
    },
    include: {
      visit: {
        include: {
          treatment: {
            select: {
              diagnosisPulpa: true,
              nomorGigi: true,
            },
          },
        },
      },
    },
    orderBy: { waktuKirim: "desc" },
  });

  const sentCount = reminders.filter((r) => r.statusKirim === "SENT").length;
  const pendingCount = reminders.filter((r) => r.statusKirim !== "SENT").length;

  const filteredReminders = reminders.filter((r) => {
    if (activeFilter === "sent") return r.statusKirim === "SENT";
    if (activeFilter === "pending") return r.statusKirim !== "SENT";
    return true;
  });

  const filterTabs: { key: FilterKey; label: string; count: number; href: string }[] = [
    { key: "all", label: "Semua", count: reminders.length, href: "/pasien/notifications" },
    {
      key: "pending",
      label: "Terjadwal H-1",
      count: pendingCount,
      href: "/pasien/notifications?status=pending",
    },
    {
      key: "sent",
      label: "Terkirim",
      count: sentCount,
      href: "/pasien/notifications?status=sent",
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Clinical Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-800 p-6 sm:p-8 text-white shadow-lg shadow-blue-950/10">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-sky-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-14 left-1/3 h-44 w-44 rounded-full bg-blue-400/10 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-200 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5" />
              Pusat Pengingat Pasien
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Notifikasi &amp; Pengingat Kontrol
            </h1>
            <p className="text-sm text-sky-100/85 leading-relaxed">
              Pantau jadwal pengingat otomatis H-1 dan riwayat pesan perawatan dari klinik SmileCare
              agar kunjungan kontrol Anda selalu tepat waktu.
            </p>
          </div>

          <Link
            href="/pasien/visits"
            className="inline-flex items-center justify-center gap-2 self-start sm:self-center rounded-2xl bg-white px-4 py-2.5 text-xs font-extrabold text-blue-950 shadow-sm transition hover:bg-sky-50 shrink-0"
          >
            <Calendar className="h-4 w-4 text-blue-600" />
            Lihat Jadwal Kontrol
          </Link>
        </div>
      </section>

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">Total Pengingat</p>
            <p className="mt-1 text-2xl font-extrabold text-blue-950">{reminders.length}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Seluruh notifikasi terdaftar</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shrink-0">
            <Bell className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">Terjadwal H-1</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-700">{pendingCount}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Menunggu waktu pengiriman</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 shrink-0">
            <BellRing className="h-5 w-5" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">Sudah Terkirim</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">{sentCount}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Terkirim ke kanal pengingat</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    active ? "bg-white/20 text-white" : "bg-white text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </div>

        <p className="px-2 text-xs text-slate-500">
          Menampilkan <span className="font-bold text-blue-950">{filteredReminders.length}</span> dari{" "}
          <span className="font-bold text-blue-950">{reminders.length}</span> pengingat
        </p>
      </div>

      {/* Notification List */}
      {filteredReminders.length === 0 ? (
        <div className="rounded-3xl border border-blue-100 bg-white p-10 sm:p-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
            <Bell className="h-7 w-7" />
          </div>
          <p className="text-base font-extrabold text-blue-950">
            {reminders.length === 0
              ? "Belum ada notifikasi pengingat"
              : "Tidak ada pengingat pada kategori ini"}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-slate-500 leading-relaxed">
            {reminders.length === 0
              ? "Pengingat otomatis H-1 akan muncul di sini setelah dokter menjadwalkan kunjungan kontrol Anda."
              : "Coba pilih filter lainnya untuk melihat seluruh riwayat pengingat perawatan Anda."}
          </p>
          {activeFilter !== "all" && (
            <Link
              href="/pasien/notifications"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
            >
              Tampilkan Semua Pengingat
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredReminders.map((r) => {
            const isSent = r.statusKirim === "SENT";
            return (
              <Link
                key={r.id}
                href={`/pasien/visits/${r.visitId}`}
                className="group block rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                        isSent
                          ? "border-emerald-100 bg-emerald-50 text-emerald-600"
                          : "border-amber-100 bg-amber-50 text-amber-600"
                      }`}
                    >
                      {isSent ? <CheckCircle2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                    </div>

                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm sm:text-base font-extrabold text-blue-950 group-hover:text-blue-700 transition">
                          Pengingat Kontrol ke-{r.visit.kunjunganKe}
                        </h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 ring-1 ring-sky-200/70">
                          <MessageCircle className="h-3 w-3" />
                          {r.kanal}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isSent
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {isSent ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {isSent ? "Terkirim" : "Terjadwal H-1"}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {r.pesan || `Pengingat kontrol untuk ${r.visit.fokusPerawatan}.`}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-[11px] font-medium text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                          <span>
                            Jadwal kirim:{" "}
                            <strong className="font-semibold text-slate-700">
                              {r.waktuKirim.toLocaleString("id-ID", {
                                dateStyle: "medium",
                                timeStyle: "short",
                              })}
                            </strong>
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-sky-600 shrink-0" />
                          <span>
                            Jadwal kontrol:{" "}
                            <strong className="font-semibold text-slate-700">
                              {r.visit.jadwalKontrol.toLocaleDateString("id-ID", {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}
                            </strong>
                          </span>
                        </span>
                        {r.visit.treatment?.nomorGigi && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            Gigi {r.visit.treatment.nomorGigi} &bull; {r.visit.fokusPerawatan}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 self-end sm:self-center text-xs font-bold text-blue-600 shrink-0">
                    <span>Detail Kontrol</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
