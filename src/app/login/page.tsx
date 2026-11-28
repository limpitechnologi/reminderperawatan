"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Lock, Mail, Stethoscope, UserRound } from "lucide-react";
import { ToothLineLogo, ToothMascot } from "@/components/SmileCareMascot";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "doctor" ? "DOCTOR" : "PATIENT";

  const [role, setRole] = useState<"DOCTOR" | "PATIENT">(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50/60 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-blue-100 p-8 space-y-6">
        {/* Role Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setRole("PATIENT");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
              role === "PATIENT"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <UserRound className="w-4 h-4" />
            Pasien
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("DOCTOR");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition ${
              role === "DOCTOR"
                ? "bg-blue-900 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            Dokter Sp.KG
          </button>
        </div>

        {/* Header matching reference */}
        {role === "DOCTOR" ? (
          <div className="text-center space-y-2 pt-2">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center mx-auto">
              <ToothLineLogo className="w-10 h-10" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900">
              Selamat Datang
              <br />
              Dokter Sp.KG
            </h1>
            <p className="text-xs text-slate-500">
              Silakan login menggunakan akun khusus dokter
            </p>
          </div>
        ) : (
          <div className="text-center space-y-2 pt-1">
            <Link href="/" className="inline-flex items-center gap-2 justify-center">
              <ToothMascot className="w-14 h-14" />
              <div className="text-left">
                <span className="text-2xl font-extrabold text-blue-950 block leading-none">
                  SmileCare
                </span>
                <span className="text-[11px] font-semibold text-sky-600">
                  Sehat Gigi, Hidup Lebih Baik
                </span>
              </div>
            </Link>
            <div className="pt-2">
              <h1 className="text-xl font-extrabold text-blue-950">Selamat Datang!</h1>
              <p className="text-xs text-slate-500">Silakan masuk untuk melanjutkan</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">
              {role === "DOCTOR" ? "Email" : "Nomor HP / Email"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={role === "DOCTOR" ? "dokter@smilecare.id" : "0812xxxxxxxx"}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {role === "PATIENT" && (
            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Ingat saya
              </label>
              <span className="text-blue-600 font-semibold">Scan QR lebih cepat</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-md ${
              role === "DOCTOR"
                ? "bg-blue-900 hover:bg-blue-950"
                : "bg-blue-600 hover:bg-blue-700"
            } disabled:opacity-60`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {role === "DOCTOR" ? "Login" : "Masuk"}
          </button>
        </form>

        <p className="text-center text-[11px] text-slate-400">
          {role === "PATIENT"
            ? "Gunakan nomor HP/email terdaftar atau scan QR Code dari dokter."
            : "Akses khusus Dokter Sp.KG Klinik SmileCare."}
        </p>
      </div>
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
