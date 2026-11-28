import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { CalendarCheck, QrCode, ShieldCheck, Sparkles, Stethoscope, UserRound } from "lucide-react";

export default async function HomePage() {
  const session = await getSession();
  if (session?.role === "DOCTOR") {
    redirect("/admin/dashboard");
  }
  if (session?.role === "PATIENT") {
    redirect("/pasien/dashboard");
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-extrabold text-blue-950 tracking-tight">SmileCare</span>
            <p className="text-xs text-sky-600 font-medium">Sehat Gigi, Hidup Lebih Baik</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login?role=patient"
            className="px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 rounded-xl transition"
          >
            Masuk Pasien
          </Link>
          <Link
            href="/login?role=doctor"
            className="px-4 py-2 text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 rounded-xl shadow-sm transition"
          >
            Portal Dokter Sp.KG
          </Link>
        </div>
      </header>

      <section className="flex-1 max-w-6xl mx-auto px-6 py-12 grid lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            Web Edukasi &amp; Pengingat Perawatan Saluran Akar (PSA)
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 leading-tight">
            Pantau Jadwal Kontrol &amp; Progres Perawatan Gigi Lebih Mudah
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Dokter Sp.KG menetapkan diagnosis, rencana jumlah kunjungan, dan jadwal kontrol secara terstruktur.
            Pasien cukup memindai QR Code untuk melihat jadwal, pengingat otomatis, dan materi edukasi PSA.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/login?role=doctor"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-slate-900 text-white font-semibold hover:bg-slate-800 shadow-md transition"
            >
              <Stethoscope className="w-5 h-5" />
              Masuk sebagai Dokter Sp.KG
            </Link>
            <Link
              href="/login?role=patient"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-md transition"
            >
              <UserRound className="w-5 h-5" />
              Masuk sebagai Pasien
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-blue-100 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900">Portal Dokter Sp.KG</h3>
            <p className="text-sm text-slate-600">
              Input data pasien, pilih diagnosis pulpa &amp; apikal, tentukan jumlah kunjungan (1..N), dan pantau kepatuhan.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-sky-100 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900">Akses QR Code Unik</h3>
            <p className="text-sm text-slate-600">
              Setiap pasien mendapatkan QR Code unik untuk langsung mengakses jadwal kontrol dan edukasi pribadi.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-sm space-y-3 sm:col-span-2">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CalendarCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900">Pengingat Otomatis &amp; Evaluasi Kepatuhan</h3>
            <p className="text-sm text-slate-600">
              Pengingat H-1 via WhatsApp &amp; dashboard, pengajuan reschedule oleh pasien, serta ekspor laporan `.XLSX`/`.CSV` untuk analisis SPSS.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
