"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  FileCheck2,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
  UserCheck,
} from "lucide-react";

export default function AdminProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [spesialisasi, setSpesialisasi] = useState("Spesialis Konservasi Gigi (Sp.KG)");
  const [nomorStr, setNomorStr] = useState("STR-31.1.1.100.2.22.849201");
  const [nomorSip, setNomorSip] = useState("SIP.446/0821/DSP-DPMPTSP/2024");
  const [klinik, setKlinik] = useState("Klinik Utama SmileCare Dental Center");
  const [jadwalPraktik, setJadwalPraktik] = useState("Senin – Jumat, 09:00 – 17:00 WIB");

  // Security password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/admin/profile");
        if (res.ok) {
          const data = await res.json();
          if (data.doctor) {
            setName(data.doctor.name || "");
            setEmail(data.doctor.email || "");
            setPhone(data.doctor.phone || "");
            if (data.doctor.spesialisasi) setSpesialisasi(data.doctor.spesialisasi);
            if (data.doctor.nomorStr) setNomorStr(data.doctor.nomorStr);
            if (data.doctor.nomorSip) setNomorSip(data.doctor.nomorSip);
            if (data.doctor.klinik) setKlinik(data.doctor.klinik);
            if (data.doctor.jadwalPraktik) setJadwalPraktik(data.doctor.jadwalPraktik);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (newPassword && newPassword !== confirmPassword) {
      setErrorMsg("Konfirmasi password baru tidak cocok.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memperbarui profil.");
        setSaving(false);
        return;
      }

      setSuccessMsg("Profil dan kredensial dokter berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  const initials = name
    ? name
        .replace(/drg\.|Sp\.KG|,/g, "")
        .trim()
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "AP";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs font-semibold">Memuat profil dokter...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16 max-w-5xl">
      {/* Hero Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Poli Konservasi Gigi (Sp.KG)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Profil &amp; Kredensial Dokter
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Kelola data identitas klinis, nomor STR &amp; SIP, kontak resmi, serta keamanan akun dokter spesialis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Dashboard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2.5 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2.5 shadow-2xs">
          <div className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Doctor Summary Identity Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-xl flex items-center justify-center shrink-0 shadow-md ring-4 ring-blue-50">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{name}</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                  Dokter Praktik Aktif
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">{spesialisasi}</p>
              <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {klinik}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {jadwalPraktik}
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-start sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 gap-1.5 shrink-0">
            <span className="text-[11px] font-mono text-slate-400">ID Dokter: DOC-2026-001</span>
            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              Spesialis Konservasi Gigi
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Form Section 1: Data Identitas & Kontak */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Data Identitas Klinis &amp; Kredensial
                </h3>
                <p className="text-xs text-slate-500">
                  Informasi nama gelar, nomor registrasi medis resmi, dan kontak klinik
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
              Kredensial Resmi
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4.5">
            {/* Nama Lengkap */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap &amp; Gelar Dokter <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: drg. Andi Pratama, Sp.KG"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Spesialisasi */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bidang Spesialisasi
              </label>
              <div className="relative">
                <Stethoscope className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  readOnly
                  value={spesialisasi}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-700 font-medium cursor-not-allowed outline-none"
                />
              </div>
            </div>

            {/* Nomor STR */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">Nomor STR (Konsil Kedokteran)</label>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Terverifikasi KKI
                </span>
              </div>
              <div className="relative">
                <FileCheck2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  readOnly
                  value={nomorStr}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-700 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            {/* Nomor SIP */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">Nomor SIP (Izin Praktik)</label>
                <span className="text-[10px] text-blue-600 font-semibold">Berlaku Aktif</span>
              </div>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  readOnly
                  value={nomorSip}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-700 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            {/* Email Dokter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Resmi Dokter <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dokter@smilecare.id"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* No. Telepon / WhatsApp */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                No. WhatsApp Dokter <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Form Section 2: Keamanan Akun & Ubah Password */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 font-bold text-xs flex items-center justify-center border border-amber-100">
                2
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Keamanan &amp; Autentikasi Akun
                </h3>
                <p className="text-xs text-slate-500">
                  Perbarui kata sandi login dokter secara berkala untuk menjaga kerahasiaan rekam medis
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
              Opsional
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi password baru"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Data profil disimpan dan terenkripsi aman pada sistem SmileCare EHR.</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Link
              href="/admin/dashboard"
              className="px-5 py-2.5 rounded-xl border border-slate-200/90 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm disabled:opacity-60 transition"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Perubahan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan Profil</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
