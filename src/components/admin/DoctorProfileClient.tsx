"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

interface DoctorProfileData {
  id: number;
  name: string;
  email: string | null;
  phone: string;
  spesialisasi: string;
  noStr: string;
  klinik: string;
  alamatKlinik: string;
  jamPraktik: string;
  bio: string;
  createdAt: string;
}

interface DoctorStats {
  totalTreatments: number;
  activeTreatments: number;
  completedTreatments: number;
}

const inputWithIcon =
  "w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition";

function getPasswordStrength(pw: string) {
  if (!pw) return { label: "", pct: 0, barCls: "bg-slate-200", textCls: "text-slate-500" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;

  if (score <= 1) {
    return { label: "Lemah", pct: 33, barCls: "bg-rose-500", textCls: "text-rose-600" };
  }
  if (score <= 2) {
    return { label: "Sedang", pct: 66, barCls: "bg-amber-500", textCls: "text-amber-600" };
  }
  return { label: "Kuat", pct: 100, barCls: "bg-emerald-500", textCls: "text-emerald-600" };
}

export function DoctorProfileClient({
  doctor,
  stats,
}: {
  doctor: DoctorProfileData;
  stats: DoctorStats;
}) {
  const router = useRouter();

  // Informasi Akun
  const [name, setName] = useState(doctor.name);
  const [email, setEmail] = useState(doctor.email || "");
  const [phone, setPhone] = useState(doctor.phone);
  const [accountSaving, setAccountSaving] = useState(false);
  const [accountMsg, setAccountMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Praktik & Kredensial
  const [spesialisasi, setSpesialisasi] = useState(
    doctor.spesialisasi || "Konservasi Gigi (Sp.KG)"
  );
  const [noStr, setNoStr] = useState(doctor.noStr);
  const [klinik, setKlinik] = useState(doctor.klinik || "Klinik Gigi SmileCare");
  const [jamPraktik, setJamPraktik] = useState(doctor.jamPraktik);
  const [alamatKlinik, setAlamatKlinik] = useState(doctor.alamatKlinik);
  const [bio, setBio] = useState(doctor.bio);
  const [practiceSaving, setPracticeSaving] = useState(false);
  const [practiceMsg, setPracticeMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Keamanan & Kata Sandi
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const strength = getPasswordStrength(newPassword);

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setAccountMsg(null);
    setAccountSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "profile", name, email, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAccountMsg({ type: "err", text: data.error || "Gagal memperbarui profil." });
        return;
      }
      setAccountMsg({ type: "ok", text: data.message || "Informasi akun berhasil disimpan." });
      router.refresh();
    } catch {
      setAccountMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setAccountSaving(false);
    }
  }

  async function handleSavePractice(e: React.FormEvent) {
    e.preventDefault();
    setPracticeMsg(null);
    setPracticeSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "practice",
          spesialisasi,
          noStr,
          klinik,
          alamatKlinik,
          jamPraktik,
          bio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPracticeMsg({ type: "err", text: data.error || "Gagal menyimpan data praktik." });
        return;
      }
      setPracticeMsg({ type: "ok", text: data.message || "Informasi praktik disimpan." });
      router.refresh();
    } catch {
      setPracticeMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setPracticeSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);

    if (newPassword.length < 6) {
      setPwMsg({ type: "err", text: "Kata sandi baru minimal 6 karakter." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "err", text: "Konfirmasi kata sandi baru tidak cocok." });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "password",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwMsg({ type: "err", text: data.error || "Gagal mengganti kata sandi." });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg({ type: "ok", text: data.message || "Kata sandi berhasil diperbarui." });
    } catch {
      setPwMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Profil &amp; Pengaturan Akun
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Kelola identitas dokter, kredensial praktik klinis, dan keamanan kata sandi Anda.
        </p>
      </div>

      {/* Top Identity Summary Card */}
      <div className="rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 backdrop-blur flex items-center justify-center shrink-0">
              <Stethoscope className="w-8 h-8 text-sky-400" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-white truncate">
                  {name || doctor.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-[11px] font-bold shrink-0">
                  <BadgeCheck className="w-3.5 h-3.5 text-sky-400" />
                  Dokter Sp.KG
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 truncate">
                {spesialisasi || "Konservasi Gigi (Sp.KG)"} • {klinik || "SmileCare"}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {email || "Email belum diatur"} • {phone}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full lg:w-auto">
            <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/10 border border-white/10 text-center min-w-0">
              <p className="text-lg sm:text-xl font-extrabold text-white leading-none">
                {stats.totalTreatments}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-300 font-medium mt-1.5 truncate">Total Kasus</p>
            </div>
            <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/10 border border-white/10 text-center min-w-0">
              <p className="text-lg sm:text-xl font-extrabold text-sky-300 leading-none">
                {stats.activeTreatments}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-300 font-medium mt-1.5 truncate">On-Progress</p>
            </div>
            <div className="px-2 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-white/10 border border-white/10 text-center min-w-0">
              <p className="text-lg sm:text-xl font-extrabold text-emerald-300 leading-none">
                {stats.completedTreatments}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-300 font-medium mt-1.5 truncate">Selesai</p>
            </div>
          </div>
        </div>
      </div>

      {/* Balanced 12-Column Grid — Everything Immediately Accessible */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Informasi Akun + Praktik & Kredensial */}
        <div className="xl:col-span-7 min-w-0 space-y-6">
          {/* Card 1: Informasi Akun & Kontak */}
          <form
            onSubmit={handleSaveAccount}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <UserRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Informasi Akun &amp; Kontak</h3>
                <p className="text-xs text-slate-500">
                  Identitas login dan kontak utama Dokter Sp.KG
                </p>
              </div>
            </div>

            {accountMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${accountMsg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
                  }`}
              >
                {accountMsg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {accountMsg.text}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nama Lengkap &amp; Gelar *
                </label>
                <div className="relative">
                  <UserRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="drg. Nama Lengkap, Sp.KG"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Email Login
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dokter@smilecare.id"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nomor HP / WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className={inputWithIcon}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={accountSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-sm disabled:opacity-60 transition"
              >
                {accountSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Informasi Akun
              </button>
            </div>
          </form>

          {/* Card 2: Praktik & Kredensial */}
          <form
            onSubmit={handleSavePractice}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <BriefcaseMedical className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Praktik &amp; Kredensial</h3>
                <p className="text-xs text-slate-500">
                  Spesialisasi, nomor STR/SIP, lokasi klinik, dan jadwal praktik
                </p>
              </div>
            </div>

            {practiceMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${practiceMsg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
                  }`}
              >
                {practiceMsg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {practiceMsg.text}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Spesialisasi
                </label>
                <div className="relative">
                  <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={spesialisasi}
                    onChange={(e) => setSpesialisasi(e.target.value)}
                    placeholder="Konservasi Gigi (Sp.KG)"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nomor STR / SIP
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={noStr}
                    onChange={(e) => setNoStr(e.target.value)}
                    placeholder="Contoh: STR-31121004..."
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Nama Klinik / RS
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={klinik}
                    onChange={(e) => setKlinik(e.target.value)}
                    placeholder="Klinik Gigi SmileCare"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Jam Praktik
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={jamPraktik}
                    onChange={(e) => setJamPraktik(e.target.value)}
                    placeholder="Senin–Sabtu, 09.00–17.00 WIB"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Alamat Klinik
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={alamatKlinik}
                    onChange={(e) => setAlamatKlinik(e.target.value)}
                    placeholder="Jl. Kesehatan No. 12, Jakarta"
                    className={inputWithIcon}
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Profil Singkat / Catatan Praktik
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Ringkasan pengalaman klinis atau catatan tambahan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm text-slate-900 placeholder:text-slate-400 transition"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={practiceSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm shadow-blue-600/20 disabled:opacity-60 transition"
              >
                {practiceSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Simpan Informasi Praktik
              </button>
            </div>
          </form>
        </div>

        {/* Right Column (5 cols): Keamanan Kata Sandi + Ringkasan Kredensial */}
        <div className="xl:col-span-5 min-w-0 space-y-6">
          {/* Card 3: Ubah Kata Sandi */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Keamanan &amp; Kata Sandi</h3>
                <p className="text-xs text-slate-500">Perbarui kata sandi portal dokter secara berkala</p>
              </div>
            </div>

            {pwMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${pwMsg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
                  }`}
              >
                {pwMsg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {pwMsg.text}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Kata Sandi Saat Ini *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi lama"
                    className={`${inputWithIcon} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    aria-label="Toggle kata sandi saat ini"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Kata Sandi Baru *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showNew ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className={`${inputWithIcon} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    aria-label="Toggle kata sandi baru"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${strength.barCls}`}
                        style={{ width: `${strength.pct}%` }}
                      />
                    </div>
                    <p className={`text-[11px] font-bold ${strength.textCls}`}>
                      Kekuatan sandi: {strength.label}
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Konfirmasi Kata Sandi Baru *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className={`${inputWithIcon} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    aria-label="Toggle konfirmasi kata sandi"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <button
                type="submit"
                disabled={pwSaving}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-blue-600/20 disabled:opacity-60 transition"
              >
                {pwSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                Perbarui Kata Sandi
              </button>
            </div>
          </form>

          {/* Card 4: Ringkasan Kredensial */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <h3 className="text-sm font-bold text-slate-900">Ringkasan Kredensial</h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3" />
                Aktif
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-xs">
              <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">No. STR / SIP</dt>
                <dd className="text-slate-800 font-bold text-right min-w-0 break-words">
                  {noStr || <span className="text-slate-400 font-normal">Belum diisi</span>}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">Klinik / RS</dt>
                <dd className="text-slate-800 font-bold text-right min-w-0 break-words">{klinik || "-"}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">Jam Praktik</dt>
                <dd className="text-slate-800 font-bold text-right min-w-0 break-words">
                  {jamPraktik || <span className="text-slate-400 font-normal">Belum diatur</span>}
                </dd>
              </div>
              <div className="py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold mb-1">Alamat Praktik</dt>
                <dd className="text-slate-700 leading-relaxed">
                  {alamatKlinik || <span className="text-slate-400">Belum diisi</span>}
                </dd>
              </div>
              {bio && (
                <div className="py-1 border-b border-slate-50">
                  <dt className="text-slate-400 font-semibold mb-1">Catatan Praktik</dt>
                  <dd className="text-slate-700 leading-relaxed">{bio}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 pt-1">
                <dt className="text-slate-400 font-semibold">Terdaftar Sejak</dt>
                <dd className="text-slate-700 font-semibold">
                  {new Date(doctor.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" })}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
