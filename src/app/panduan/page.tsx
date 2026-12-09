import Link from "next/link";
import Image from "next/image";
import { DOCTOR_GUIDE_STEPS, PATIENT_GUIDE_STEPS } from "@/lib/guide";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

export default function PanduanPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50/70 via-white to-slate-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/logo-smilecare.png"
              alt="SmileCare"
              width={160}
              height={48}
              className="h-9 sm:h-11 w-auto"
              priority
            />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              Beranda
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition whitespace-nowrap"
            >
              Masuk Portal
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-700 p-6 sm:p-10 text-white shadow-xl shadow-blue-950/10">
          <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-sky-400/15 blur-2xl" />
          <div className="relative space-y-3 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold text-sky-100">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              Panduan Resmi Penggunaan Website
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Panduan Penggunaan SmileCare PSA
            </h1>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed">
              Ikuti panduan di bawah ini sebelum masuk atau menggunakan portal pasien maupun portal
              dokter spesialis konservasi gigi (Sp.KG).
            </p>
          </div>
        </section>

        {/* Dual Guide Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Patient Guide */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-blue-50 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-blue-950">Panduan Untuk Pasien</h2>
                  <p className="text-xs text-slate-500">Alur lengkap dari scan QR hingga kuis akhir</p>
                </div>
              </div>
              <Link
                href="/login?role=patient"
                className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold shrink-0 whitespace-nowrap transition"
              >
                Masuk Pasien
              </Link>
            </div>

            <div className="space-y-3.5">
              {PATIENT_GUIDE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-2xl border border-blue-100/80 bg-sky-50/40 flex items-start gap-3.5"
                >
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-blue-950">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-start gap-3 text-xs text-blue-900 leading-relaxed">
              <QrCode className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
              <span>
                <strong>Tips Akses Cepat:</strong> Jika dokter memberikan kartu QR Code, cukup arahkan kamera HP ke QR Code tersebut untuk langsung masuk tanpa mengetik ulang kata sandi.
              </span>
            </div>
          </div>

          {/* Doctor Guide */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Stethoscope className="w-5 h-5 text-sky-400" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Panduan Untuk Dokter / Admin
                  </h2>
                  <p className="text-xs text-slate-500">Manajemen pasien, jadwal, kuis, dan laporan</p>
                </div>
              </div>
              <Link
                href="/login?role=doctor"
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 whitespace-nowrap transition"
              >
                Masuk Dokter
              </Link>
            </div>

            <div className="space-y-3.5">
              {DOCTOR_GUIDE_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-start gap-3.5"
                >
                  <span className="w-8 h-8 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200 flex items-start gap-3 text-xs text-slate-700 leading-relaxed">
              <ShieldCheck className="w-5 h-5 text-slate-800 shrink-0 mt-0.5" />
              <span>
                <strong>Catatan Peneliti:</strong> Kunci jawaban Kuis Pemahaman PSA disembunyikan dari sisi pasien dan hanya dapat diakses pada menu <strong>Kuis &amp; Evaluasi</strong>, tab <strong>Hasil Kuis</strong> di Detail Pasien, serta file ekspor Excel.
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
