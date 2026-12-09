"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PublicUserGuideModal } from "@/components/PublicUserGuideModal";
import {
  ArrowLeft,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  QrCode,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "doctor" ? "DOCTOR" : "PATIENT";
  const justRegistered = searchParams.get("registered") === "1";

  const [role, setRole] = useState<"DOCTOR" | "PATIENT">(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isDoctor = role === "DOCTOR";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk. Periksa kembali data Anda.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-100/70 flex flex-col">
      {/* Ambient decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full bg-sky-200/40 blur-3xl" />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-white/80 backdrop-blur border border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 shadow-sm transition shrink-0 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Kembali ke Beranda
          </Link>
          <PublicUserGuideModal
            defaultRole={role}
            autoOpenOnFirstVisit
            showTriggerButton
            triggerLabel="Panduan"
          />
        </div>

        <Link
          href="/register"
          className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition hidden sm:inline-flex items-center gap-1"
        >
          Pasien baru? <span className="underline underline-offset-4">Daftar sekarang</span>
        </Link>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-4 pb-8 sm:px-6">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-blue-900/10 border border-white overflow-hidden">
          {/* Left Branding Panel */}
          <div
            className={`hidden lg:flex lg:col-span-5 flex-col justify-between p-10 text-white transition-colors duration-300 relative overflow-hidden ${isDoctor
              ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950"
              : "bg-gradient-to-br from-blue-600 via-blue-700 to-sky-600"
              }`}
          >
            <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-sky-300/20 blur-2xl" />

            <div className="relative space-y-6">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur text-xs font-semibold text-blue-50">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isDoctor ? "Portal Klinik Sp.KG" : "Portal Pasien Terpadu"}
                </span>
                <h1 className="text-3xl font-extrabold leading-tight">
                  {isDoctor
                    ? "Kelola Pasien & Jadwal PSA Lebih Terukur"
                    : "Pantau Kontrol Gigi Tanpa Khawatir Lupa"}
                </h1>
                <p className="text-sm text-blue-100/90 leading-relaxed">
                  {isDoctor
                    ? "Catat diagnosis pulpa & apikal, atur jadwal kunjungan bertahap, serta pantau kepatuhan pasien dalam satu dasbor."
                    : "Akses jadwal kunjungan kontrol, pengingat otomatis H-1 via WhatsApp, dan materi edukasi Perawatan Saluran Akar."}
                </p>
              </div>
            </div>

            <div className="relative space-y-3 pt-8 border-t border-white/15">
              {[
                { icon: CalendarCheck, text: "Jadwal kontrol & pengajuan reschedule praktis" },
                { icon: BellRing, text: "Pengingat otomatis H-1 sebelum jadwal kontrol" },
                { icon: QrCode, text: "Akses cepat melalui scan QR Code kartu pasien" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="flex items-center gap-3 text-xs text-blue-50">
                    <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-medium leading-snug">{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 min-w-0 p-6 sm:p-10 md:p-12 flex flex-col justify-center space-y-6">
            {/* Logo & Heading */}
            <div className="space-y-2 text-center lg:text-left">
              <div className="flex justify-center lg:justify-start mb-3">
                <Link href="/" className="inline-block">
                  <Image
                    src="/logo-smilecare.png"
                    alt="SmileCare"
                    width={176}
                    height={52}
                    className="h-12 w-auto"
                    priority
                  />
                </Link>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Selamat Datang Kembali
              </h2>
              <p className="text-sm text-slate-500">
                {isDoctor
                  ? "Masuk ke Portal Dokter Sp.KG untuk mengelola perawatan pasien."
                  : "Masuk ke akun pasien SmileCare untuk melihat jadwal & edukasi Anda."}
              </p>
            </div>

            {/* Role Selector */}
            <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1.5 bg-slate-100/90 rounded-2xl border border-slate-200/60">
              <button
                type="button"
                onClick={() => {
                  setRole("PATIENT");
                  setError("");
                }}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${!isDoctor
                  ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                  : "text-slate-600 hover:text-slate-900"
                  }`}
              >
                <UserRound className="w-4 h-4 shrink-0" />
                Pasien
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole("DOCTOR");
                  setError("");
                }}
                className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${isDoctor
                  ? "bg-slate-900 text-white shadow-md shadow-slate-300"
                  : "text-slate-600 hover:text-slate-900"
                  }`}
              >
                <Stethoscope className="w-4 h-4 shrink-0" />
                Dokter Sp.KG
              </button>
            </div>

            {/* Registration success alert */}
            {justRegistered && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Pendaftaran berhasil! Silakan masuk dengan nomor HP/email dan kata sandi Anda.
              </div>
            )}

            {/* Error alert */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  {isDoctor ? "Email Dokter" : "Nomor HP / Email"}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={isDoctor ? "dokter@smilecare.id" : "0812xxxxxxxx atau email"}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Kata Sandi
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold"
                  >
                    Lupa kata sandi?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full pl-11 pr-11 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg disabled:opacity-60 ${isDoctor
                  ? "bg-slate-900 hover:bg-slate-800 shadow-slate-200"
                  : "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                  }`}
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {isDoctor ? "Masuk Portal Dokter" : "Masuk ke SmileCare"}
              </button>
            </form>

            {/* Footer Links */}
            <div className="space-y-3 pt-1">
              {!isDoctor && (
                <p className="text-center text-sm text-slate-600">
                  Belum punya akun pasien?{" "}
                  <Link href="/register" className="text-blue-600 font-bold hover:underline">
                    Daftar sekarang
                  </Link>
                </p>
              )}

              <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-sky-50/80 border border-sky-100 text-xs text-slate-600">
                <QrCode className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  Pasien juga dapat memindai <strong className="text-slate-800">QR Code</strong> dari kartu kontrol untuk akses cepat tanpa login manual.
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sky-50" />}>
      <LoginForm />
    </Suspense>
  );
}
