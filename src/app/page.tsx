import Link from "next/link";
import { redirect } from "next/navigation";
import Image from "next/image";
import { getSession } from "@/lib/auth";
import { PublicUserGuideModal } from "@/components/PublicUserGuideModal";
import {
  Activity,
  ArrowRight,
  BellRing,
  BookOpenCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

export default async function HomePage() {
  const session = await getSession();
  if (session?.role === "DOCTOR") redirect("/admin/dashboard");
  if (session?.role === "PATIENT") redirect("/pasien/dashboard");

  return (
    <main className="min-h-screen bg-white text-slate-900 flex flex-col overflow-x-hidden">
      {/* ── Top Navigation Bar ── */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-6">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/logo-smilecare.png"
              alt="SmileCare"
              width={176}
              height={52}
              className="h-9 sm:h-11 w-auto"
              priority
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#fitur" className="hover:text-blue-600 transition">
              Fitur Klinis
            </a>
            <a href="#alur" className="hover:text-blue-600 transition">
              Alur Perawatan
            </a>
            <a href="#akses" className="hover:text-blue-600 transition">
              Portal Akses
            </a>
            <Link href="/panduan" className="text-blue-600 hover:text-blue-700 transition">
              Panduan
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <Link
              href="/login?role=patient"
              className="hidden sm:inline-flex px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-blue-700 hover:bg-slate-50 rounded-xl transition whitespace-nowrap"
            >
              Masuk Pasien
            </Link>
            <Link
              href="/register"
              className="px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition whitespace-nowrap"
            >
              Daftar
            </Link>
            <Link
              href="/login?role=doctor"
              className="px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-xl shadow-sm transition whitespace-nowrap"
            >
              Portal Dokter
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section className="relative border-b border-slate-100 bg-gradient-to-b from-slate-50/80 via-white to-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-sky-100/60 via-blue-50/30 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 min-w-0 space-y-6 sm:space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-xs font-bold tracking-wide max-w-full">
              <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Sistem Edukasi &amp; Pemantauan Perawatan Saluran Akar (PSA)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.14]">
              Kontrol Perawatan Saluran Akar Lebih{" "}
              <span className="text-blue-600">Terstruktur &amp; Tepat Waktu</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Platform terpadu bagi Dokter Konservasi Gigi (Sp.KG) dan pasien untuk mengelola diagnosis,
              penjadwalan kontrol bertahap, pengingat otomatis H-1, akses QR Code pribadi, serta materi edukasi klinis.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/login?role=patient"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-lg shadow-blue-600/20 transition"
              >
                <UserRound className="w-4 h-4 shrink-0" />
                Portal Pasien
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                href="/login?role=doctor"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md transition"
              >
                <Stethoscope className="w-4 h-4 shrink-0" />
                Portal Dokter Sp.KG
              </Link>
              <PublicUserGuideModal
                autoOpenOnFirstVisit
                showTriggerButton
                triggerLabel="Panduan Penggunaan"
                triggerClassName="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-blue-700 font-bold text-sm transition"
              />
            </div>

            <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-lg">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Kepatuhan</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Pengingat H-1 WA</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Akses Cepat</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Kartu QR Pasien</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Evaluasi</p>
                <p className="text-sm font-bold text-slate-800 mt-0.5">Ekspor XLSX / SPSS</p>
              </div>
            </div>
          </div>

          {/* Right Clinical Preview Card */}
          <div className="lg:col-span-6 min-w-0">
            <div className="relative mx-auto max-w-xl">
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-blue-100/70 via-sky-50 to-slate-100 blur-xl opacity-80" />
              <div className="relative bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-900/10 overflow-hidden">
                {/* Mock Window Header */}
                <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Activity className="w-4 h-4 text-sky-400 shrink-0" />
                    <span className="text-[11px] sm:text-xs font-bold tracking-wide uppercase text-slate-200 truncate">
                      Ringkasan Rencana Perawatan PSA
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] sm:text-[11px] font-semibold shrink-0 whitespace-nowrap">
                    Aktif Terpantau
                  </span>
                </div>

                {/* Mock Clinical Content */}
                <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Diagnosis Klinis • Gigi 36
                      </p>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-1">
                        Nekrosis Pulpa / Periodontitis Apikalis
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Kode ICD-10: K04.1 • Rencana 3 Kunjungan
                      </p>
                    </div>
                    <div className="p-2.5 rounded-2xl bg-sky-50 border border-sky-200/70 text-sky-700 flex flex-col items-center shrink-0">
                      <QrCode className="w-6 h-6 sm:w-7 sm:h-7" />
                      <span className="text-[10px] font-bold mt-1 whitespace-nowrap">QR Pasien</span>
                    </div>
                  </div>

                  {/* Timeline Items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900">Kunjungan 1 — Preparasi Saluran Akar</p>
                          <p className="text-xs text-slate-500">Hadir tepat waktu</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                        Selesai
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-2xl bg-blue-50/80 border border-blue-200">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900">Kunjungan 2 — Irigasi &amp; Medikamen</p>
                          <p className="text-xs text-blue-700 font-medium">Pengingat H-1 WhatsApp terjadwal</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                        Terjadwal
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2.5 p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <CalendarCheck className="w-5 h-5 text-slate-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-700">Kunjungan 3 — Obturasi Final</p>
                          <p className="text-xs text-slate-500">Menunggu jadwal lanjutan</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-slate-200/70 text-slate-600 text-[10px] sm:text-[11px] font-bold shrink-0 whitespace-nowrap">
                        Rencana
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Clinical Standards Bar ── */}
      <section className="bg-slate-900 text-white py-8 sm:py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
          {[
            { value: "1 – N", title: "Kunjungan Terjadwal", sub: "Fleksibel sesuai kondisi klinis" },
            { value: "H-1", title: "Notifikasi Otomatis", sub: "Pengingat kontrol via WhatsApp" },
            { value: "QR", title: "Akses Kartu Pasien", sub: "Pindai langsung ke portal pribadi" },
            { value: "XLSX", title: "Ekspor Data Riset", sub: "Siap olah untuk analisis kepatuhan" },
          ].map((stat) => (
            <div key={stat.title} className="border-l border-slate-700 pl-3.5 sm:pl-5 min-w-0">
              <p className="text-xl sm:text-3xl font-extrabold text-sky-400">{stat.value}</p>
              <p className="text-xs sm:text-sm font-bold text-white mt-1">{stat.title}</p>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Core Capabilities ── */}
      <section id="fitur" className="max-w-7xl mx-auto px-6 py-20 lg:py-24">
        <div className="max-w-2xl mb-14 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
            Kapabilitas Sistem
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Dirancang Khusus untuk Alur Klinis Endodontik
          </h2>
          <p className="text-slate-600 text-base">
            Mengurangi angka putus perawatan (drop-out) melalui pemantauan jadwal yang presisi dan edukasi pasien berkelanjutan.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: ClipboardList,
              title: "Diagnosis Pulpa & Apikal (ICD)",
              desc: "Pencatatan terstandar untuk nomor gigi, diagnosis pulpa, kondisi apikal, serta kode ICD klinis di setiap pasien.",
            },
            {
              icon: CalendarCheck,
              title: "Rencana Kunjungan Bertahap",
              desc: "Atur jumlah kunjungan (1 hingga N) beserta fokus tindakan dan verifikasi kehadiran tepat waktu atau reschedule.",
            },
            {
              icon: QrCode,
              title: "Kartu QR Code Unik Pasien",
              desc: "Setiap pasien menerima QR Code khusus untuk memindai dan langsung melihat jadwal kontrol tanpa hambatan.",
            },
            {
              icon: BellRing,
              title: "Pengingat Otomatis H-1",
              desc: "Sistem menjadwalkan pengingat otomatis H-1 sebelum hari kontrol via WhatsApp dan dasbor pasien.",
            },
            {
              icon: BookOpenCheck,
              title: "Edukasi PSA Terkurasi",
              desc: "Pasien memperoleh materi persiapan sebelum kontrol dan perawatan pascatindakan agar hasil terapi optimal.",
            },
            {
              icon: FileSpreadsheet,
              title: "Monitoring & Ekspor Laporan",
              desc: "Pantau tingkat kepatuhan kontrol secara real-time dan unduh rekap data ke format Excel (.XLSX) / CSV.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-7 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-900/5 transition space-y-4"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Clinical Workflow ── */}
      <section id="alur" className="bg-slate-50 border-y border-slate-200/70 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Alur Penggunaan
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Tiga Tahap Pemantauan Perawatan
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                num: "01",
                title: "Input Diagnosis & Jadwal",
                desc: "Dokter Sp.KG mendaftarkan pasien, memilih diagnosis pulpa & apikal, lalu menyusun jadwal kunjungan kontrol.",
              },
              {
                num: "02",
                title: "Pindai QR atau Masuk Portal",
                desc: "Pasien mengakses jadwal kontrol, catatan dokter, dan materi edukasi melalui kartu QR Code atau akun pasien.",
              },
              {
                num: "03",
                title: "Pengingat & Verifikasi Hadir",
                desc: "Pengingat H-1 terkirim otomatis. Dokter memverifikasi kehadiran dan memantau kepatuhan hingga perawatan tuntas.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl border border-slate-200/80 p-7 space-y-4 shadow-sm"
              >
                <span className="inline-flex items-center justify-center px-3 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold tracking-wider">
                  TAHAP {step.num}
                </span>
                <h3 className="font-bold text-slate-900 text-lg">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dual Portal Pathways ── */}
      <section id="akses" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-50 p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                <UserRound className="w-3.5 h-3.5" />
                Untuk Pasien
              </span>
              <h3 className="text-2xl font-extrabold text-slate-900">
                Pantau Jadwal &amp; Edukasi PSA Anda
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Masuk menggunakan nomor HP atau daftar akun baru untuk melihat jadwal kontrol berikutnya, mengajukan reschedule, dan membaca panduan perawatan gigi.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/login?role=patient"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm transition"
              >
                Masuk Pasien
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-blue-200 text-blue-700 hover:bg-blue-50 text-sm font-bold transition"
              >
                Daftar Akun Baru
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-sky-300 text-xs font-bold border border-slate-700">
                <Stethoscope className="w-3.5 h-3.5" />
                Untuk Dokter Sp.KG
              </span>
              <h3 className="text-2xl font-extrabold text-white">
                Kelola Pasien &amp; Evaluasi Kepatuhan
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Masuk ke portal klinis untuk menambah pasien baru, mencetak kartu QR Code pasien, memperbarui status kunjungan, dan mengekspor laporan penelitian.
              </p>
            </div>
            <div>
              <Link
                href="/login?role=doctor"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold shadow-sm transition"
              >
                Masuk Portal Dokter
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-slate-50/70 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Image
              src="/logo-smilecare.png"
              alt="SmileCare"
              width={140}
              height={42}
              className="h-9 w-auto"
            />
            <span className="hidden sm:inline text-slate-300">|</span>
            <p className="text-xs text-slate-500 text-center sm:text-left">
              Sistem Edukasi &amp; Pengingat Perawatan Saluran Akar (PSA)
            </p>
          </div>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} SmileCare PSA. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </footer>
    </main>
  );
}
