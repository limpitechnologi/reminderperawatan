"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Lock, Mail, Sparkles, Stethoscope, UserRound } from "lucide-react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "doctor" ? "DOCTOR" : "PATIENT";

  const [role, setRole] = useState<"DOCTOR" | "PATIENT">(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-blue-100 p-8 space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5 justify-center">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold text-blue-950">SmileCare</span>
          </Link>
          <p className="text-sm text-slate-500">
            {role === "DOCTOR"
              ? "Portal Dokter Sp.KG — Pengelolaan Pasien & Jadwal PSA"
              : "Portal Pasien — Jadwal Kontrol & Edukasi Gigi"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setRole("PATIENT");
              setError("");
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
              role === "PATIENT"
                ? "bg-blue-600 text-white shadow-sm"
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
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
              role === "DOCTOR"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            Dokter Sp.KG
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {role === "DOCTOR" ? "Email Dokter" : "Nomor HP / Email"}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={role === "DOCTOR" ? "dokter@smilecare.id" : "0812xxxxxxxx"}
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-md ${
              role === "DOCTOR"
                ? "bg-slate-900 hover:bg-slate-800"
                : "bg-blue-600 hover:bg-blue-700"
            } disabled:opacity-60`}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {role === "DOCTOR" ? "Masuk Portal Dokter" : "Masuk SmileCare"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Pasien juga dapat langsung memindai QR Code dari kartu pasien untuk akses cepat.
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
