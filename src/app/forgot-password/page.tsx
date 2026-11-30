"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-blue-100/70 flex flex-col">
      <div className="pointer-events-none absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 w-[420px] h-[420px] rounded-full bg-sky-200/40 blur-3xl" />

      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-white/80 backdrop-blur border border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 hover:border-blue-200 shadow-sm transition whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          Kembali ke Login
        </Link>
        <Link
          href="/"
          className="text-xs sm:text-sm font-semibold text-slate-500 hover:text-blue-600 transition shrink-0"
        >
          Beranda
        </Link>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl shadow-blue-900/10 border border-white p-6 sm:p-10 space-y-6">
          <div className="text-center">
            <Link href="/" className="inline-flex items-center justify-center">
              <Image
                src="/logo-smilecare.png"
                alt="SmileCare"
                width={160}
                height={52}
                className="h-12 w-auto"
                priority
              />
            </Link>
          </div>

          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9 text-emerald-500" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Permintaan Dikirim</h2>
              <p className="text-sm text-slate-500 leading-relaxed">
                Jika akun <span className="font-semibold text-slate-700 break-all">{phone}</span> terdaftar,
                tim SmileCare akan menghubungi Anda via WhatsApp untuk proses reset kata sandi.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center w-full mt-2 px-6 py-3.5 rounded-2xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
              >
                Kembali ke Login
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">Lupa Kata Sandi?</h2>
                <p className="text-sm text-slate-500">
                  Masukkan nomor HP atau email terdaftar. Kami akan menghubungi Anda via WhatsApp.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Nomor HP / Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0812xxxxxxxx atau email@contoh.com"
                      className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-blue-200 disabled:opacity-60"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  Kirim Permintaan Reset
                </button>
              </form>

              <p className="text-center text-sm text-slate-500">
                Ingat kata sandi?{" "}
                <Link href="/login" className="text-blue-600 font-bold hover:underline">
                  Masuk di sini
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
