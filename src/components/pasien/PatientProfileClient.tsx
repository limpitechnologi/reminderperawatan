"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileBadge2,
  GraduationCap,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

interface PatientProfileProps {
  patient: {
    noRekamMedis: string;
    name: string;
    phone: string;
    email: string;
    tanggalLahir: string;
    jenisKelamin: string;
    pendidikan: string;
    pekerjaan: string;
    joinedAt: string;
    accessPassword: string | null;
  };
  clinicalSummary: {
    doctorName: string | null;
    doctorSpec: string | null;
    clinicName: string | null;
    diagnosisPulpa: string;
    nomorGigi: string;
    totalVisits: number;
    completedVisits: number;
  } | null;
}

const inputCls =
  "w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50/40 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition";

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getPasswordStrength(pw: string): {
  score: number;
  label: string;
  barClass: string;
  textClass: string;
} {
  if (!pw) {
    return { score: 0, label: "", barClass: "bg-slate-200", textClass: "text-slate-400" };
  }
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 9) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) {
    return { score: 1, label: "Lemah", barClass: "bg-rose-500", textClass: "text-rose-600" };
  }
  if (score === 2) {
    return { score: 2, label: "Cukup", barClass: "bg-amber-500", textClass: "text-amber-600" };
  }
  if (score === 3) {
    return { score: 3, label: "Kuat", barClass: "bg-sky-500", textClass: "text-sky-600" };
  }
  return {
    score: 4,
    label: "Sangat Kuat",
    barClass: "bg-emerald-500",
    textClass: "text-emerald-600",
  };
}

export function PatientProfileClient({ patient, clinicalSummary }: PatientProfileProps) {
  const router = useRouter();

  const [name, setName] = useState(patient.name);
  const [phone, setPhone] = useState(patient.phone);
  const [email, setEmail] = useState(patient.email);
  const [tanggalLahir, setTanggalLahir] = useState(patient.tanggalLahir);
  const [jenisKelamin, setJenisKelamin] = useState(patient.jenisKelamin);
  const [pendidikan, setPendidikan] = useState(patient.pendidikan);
  const [pekerjaan, setPekerjaan] = useState(patient.pekerjaan);

  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [savedPassword, setSavedPassword] = useState<string | null>(patient.accessPassword);
  const [showSavedPw, setShowSavedPw] = useState(false);
  const [copiedField, setCopiedField] = useState<"login" | "pw" | null>(null);

  async function handleCopy(text: string, field: "login" | "pw") {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 2000);
    } catch {
      // Clipboard API fallback ignored cleanly
    }
  }

  const initials = useMemo(() => getInitials(name), [name]);
  const pwStrength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);
  const formattedJoinDate = useMemo(
    () =>
      new Date(patient.joinedAt).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    [patient.joinedAt]
  );

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);

    try {
      const res = await fetch("/api/pasien/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "profile",
          name,
          phone,
          email,
          tanggalLahir,
          jenisKelamin,
          pendidikan,
          pekerjaan,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: data.error || "Gagal menyimpan profil." });
        return;
      }
      setMsg({ type: "ok", text: data.message || "Profil berhasil diperbarui." });
      router.refresh();
    } catch {
      setMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setSaving(false);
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
      const res = await fetch("/api/pasien/profile", {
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
        setPwMsg({ type: "err", text: data.error || "Gagal memperbarui kata sandi." });
        return;
      }
      setSavedPassword(newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg({ type: "ok", text: data.message || "Kata sandi berhasil diperbarui." });
      router.refresh();
    } catch {
      setPwMsg({ type: "err", text: "Terjadi kesalahan jaringan." });
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Patient Clinical Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-800 p-6 sm:p-8 text-white shadow-lg shadow-blue-950/10">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sky-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-blue-400/10 blur-2xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl bg-white/15 border border-white/25 text-xl sm:text-2xl font-extrabold tracking-tight text-white shadow-inner backdrop-blur">
              {initials}
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold text-sky-100 ring-1 ring-white/15">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                  Pasien Aktif SmileCare
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-0.5 font-mono text-[11px] font-bold text-sky-100 ring-1 ring-sky-300/25">
                  <FileBadge2 className="h-3.5 w-3.5" />
                  RM: {patient.noRekamMedis}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white truncate">
                {name || patient.name}
              </h1>

              <p className="text-xs sm:text-sm text-sky-100/85">
                Kelola informasi identitas pasien, kontak WhatsApp pengingat, serta keamanan akun Anda.
              </p>
            </div>
          </div>

          {/* Mini Stats Strip */}
          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 px-3 sm:px-4 py-2.5 sm:py-3 ring-1 ring-white/15 backdrop-blur min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Progres Kontrol
              </p>
              <p className="mt-0.5 text-sm sm:text-base font-extrabold text-white">
                {clinicalSummary
                  ? `${clinicalSummary.completedVisits}/${clinicalSummary.totalVisits} Selesai`
                  : "Belum ada"}
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-3 sm:px-4 py-2.5 sm:py-3 ring-1 ring-white/15 backdrop-blur min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
                Terdaftar Sejak
              </p>
              <p className="mt-0.5 text-xs sm:text-sm font-extrabold text-white">{formattedJoinDate}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main 12-Col Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Informasi Identitas Pasien (7 cols) */}
        <form
          onSubmit={handleSaveProfile}
          className="xl:col-span-7 min-w-0 bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <UserRound className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-blue-950">
                  Informasi Identitas Pasien
                </h2>
                <p className="text-xs text-slate-500">
                  Pastikan nomor WhatsApp aktif agar pengingat kontrol H-1 selalu tersampaikan.
                </p>
              </div>
            </div>
          </div>

          {msg && (
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${msg.type === "ok"
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-rose-50 border border-rose-200 text-rose-700"
                }`}
            >
              {msg.type === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {msg.text}
            </div>
          )}

          {/* Read-only Medical Record Banner */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/50 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileBadge2 className="w-4 h-4 text-blue-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Nomor Rekam Medis
                </p>
                <p className="font-mono text-sm font-extrabold text-blue-950 truncate">
                  {patient.noRekamMedis}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 border border-blue-100 shrink-0">
              <Lock className="w-3 h-3 text-slate-400" />
              Tetap
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nama Lengkap *
              </label>
              <div className="relative">
                <UserRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nomor HP (WhatsApp) *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@contoh.com"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="min-w-0">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Tanggal Lahir *
              </label>
              <div className="relative">
                <CalendarDays className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={tanggalLahir}
                  onChange={(e) => setTanggalLahir(e.target.value)}
                  className={`${inputCls} min-w-0 max-w-full`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Jenis Kelamin *
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["Laki-laki", "Perempuan"].map((jk) => (
                  <button
                    key={jk}
                    type="button"
                    onClick={() => setJenisKelamin(jk)}
                    className={`h-11 px-3 rounded-xl border text-sm font-semibold transition ${
                      jenisKelamin === jk
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-xs"
                        : "border-slate-200 bg-slate-50/40 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {jk}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Pendidikan
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={pendidikan}
                  onChange={(e) => setPendidikan(e.target.value)}
                  className={inputCls}
                >
                  <option value="">Pilih pendidikan</option>
                  <option value="SD / SMP">SD / SMP</option>
                  <option value="SMA / SMK">SMA / SMK</option>
                  <option value="S1 / Diploma">S1 / Diploma</option>
                  <option value="S2 / S3">S2 / S3</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Pekerjaan
              </label>
              <div className="relative">
                <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={pekerjaan}
                  onChange={(e) => setPekerjaan(e.target.value)}
                  placeholder="Contoh: Karyawan Swasta"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-blue-50">
            <p className="text-xs text-slate-400">
              Kolom bertanda <span className="font-bold text-slate-600">*</span> wajib diisi.
            </p>
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-sm shadow-blue-600/20 disabled:opacity-60 transition"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Simpan Profil
            </button>
          </div>
        </form>

        {/* Right Column: Clinical Summary + Security (5 cols) */}
        <div className="xl:col-span-5 min-w-0 space-y-6">
          {/* Ringkasan Perawatan & Klinik */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-blue-50 pb-4">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                <Activity className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-blue-950">
                  Ringkasan Perawatan Aktif
                </h2>
                <p className="text-xs text-slate-500">
                  Data klinis dari dokter penanggung jawab Anda
                </p>
              </div>
            </div>

            {clinicalSummary ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-blue-100 bg-slate-50/70 p-4 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <Stethoscope className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Dokter Penanggung Jawab
                      </p>
                      <p className="text-sm font-bold text-blue-950">
                        {clinicalSummary.doctorName || "Dokter SmileCare"}
                      </p>
                      {clinicalSummary.doctorSpec && (
                        <p className="text-xs text-slate-500">{clinicalSummary.doctorSpec}</p>
                      )}
                    </div>
                  </div>

                  {clinicalSummary.clinicName && (
                    <div className="flex items-start gap-2.5 pt-2 border-t border-slate-200/70">
                      <Building2 className="w-4 h-4 text-sky-600 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Klinik
                        </p>
                        <p className="text-xs font-semibold text-slate-700">
                          {clinicalSummary.clinicName}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Nomor Gigi
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-blue-950">
                      Gigi {clinicalSummary.nomorGigi}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Diagnosis
                    </p>
                    <p className="mt-1 text-xs font-bold text-blue-950 line-clamp-2">
                      {clinicalSummary.diagnosisPulpa}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/30 p-4 text-xs text-slate-500 leading-relaxed">
                Belum ada riwayat perawatan saluran akar yang tercatat untuk akun Anda.
              </div>
            )}
          </div>

          {/* Kredensial Login Manual (Untuk Login Email / No. HP) */}
          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-blue-50 pb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-blue-950">
                  Kredensial Login Manual
                </h2>
                <p className="text-xs text-slate-500">
                  Gunakan data ini jika ingin masuk tanpa memindai QR Code
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {email ? "Email / No. HP Masuk" : "Nomor HP Masuk"}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">
                    {email || phone}
                  </p>
                  {email && phone && (
                    <p className="text-[11px] text-slate-500 truncate">Atau No. HP: {phone}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(email || phone, "login")}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:text-blue-700 hover:border-blue-200 shrink-0 transition"
                >
                  {copiedField === "login" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>

              {!email && (
                <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 rounded-xl px-3 py-2 leading-relaxed">
                  Email belum diisi. Anda bisa login memakai <strong>Nomor HP</strong> di atas, atau isi kolom <strong>Email</strong> di formulir identitas sebelah lalu klik Simpan Profil.
                </p>
              )}

              <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Kata Sandi Akun
                  </p>
                  {savedPassword ? (
                    <p className="font-mono text-sm font-extrabold text-blue-950 tracking-wide mt-0.5 break-all">
                      {showSavedPw ? savedPassword : "•".repeat(Math.min(12, Math.max(8, savedPassword.length)))}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-slate-600 mt-0.5">
                      Tersimpan aman — silakan atur kata sandi baru di bawah bila diperlukan.
                    </p>
                  )}
                </div>

                {savedPassword && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowSavedPw((prev) => !prev)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-slate-600 hover:text-blue-700 transition"
                      aria-label={showSavedPw ? "Sembunyikan kata sandi akun" : "Tampilkan kata sandi akun"}
                    >
                      {showSavedPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(savedPassword, "pw")}
                      className="inline-flex items-center gap-1 px-2.5 h-9 rounded-xl bg-white border border-blue-100 text-[11px] font-bold text-slate-600 hover:text-blue-700 transition"
                    >
                      {copiedField === "pw" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Keamanan & Kata Sandi */}
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center gap-3 border-b border-blue-50 pb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-blue-950">Keamanan &amp; Kata Sandi</h2>
                <p className="text-xs text-slate-500">Gunakan minimal 6 karakter yang aman</p>
              </div>
            </div>

            {pwMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  pwMsg.type === "ok"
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
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                    Kata Sandi Saat Ini *
                  </label>
                  {savedPassword && currentPassword !== savedPassword && (
                    <button
                      type="button"
                      onClick={() => setCurrentPassword(savedPassword)}
                      className="text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      Isi otomatis sandi saat ini
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showCurrent ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Masukkan kata sandi lama"
                    className={`${inputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                    aria-label={showCurrent ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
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
                    className={`${inputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                    aria-label={showNew ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-colors ${
                            pwStrength.score >= step ? pwStrength.barClass : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-[11px] font-bold ${pwStrength.textClass}`}>
                      Kekuatan kata sandi: {pwStrength.label}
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
                    className={`${inputCls} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                    aria-label={showConfirm ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && (
                  <p
                    className={`mt-1.5 text-[11px] font-semibold ${
                      confirmPassword === newPassword ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {confirmPassword === newPassword
                      ? "Konfirmasi kata sandi cocok."
                      : "Konfirmasi kata sandi belum cocok."}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-blue-50">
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
        </div>
      </div>
    </div>
  );
}
