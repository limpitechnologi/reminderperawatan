"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DIAGNOSIS_APIKAL_OPTIONS,
  DIAGNOSIS_PULPA_OPTIONS,
  getSuggestedFokus,
} from "@/lib/diagnoses";
import {
  Activity,
  ArrowLeft,
  Calendar,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  Loader2,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Tag,
  User,
  UserPlus,
} from "lucide-react";

interface VisitDraft {
  kunjunganKe: number;
  jadwalKontrol: string;
  fokusPerawatan: string;
}

function defaultVisitDate(offsetWeeks: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetWeeks * 7);
  d.setHours(9, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
}

function buildVisits(count: number, prev: VisitDraft[]): VisitDraft[] {
  return Array.from({ length: count }, (_, idx) => {
    const num = idx + 1;
    const existing = prev.find((v) => v.kunjunganKe === num);
    return (
      existing || {
        kunjunganKe: num,
        jadwalKontrol: defaultVisitDate(num),
        fokusPerawatan: getSuggestedFokus(num),
      }
    );
  });
}

const COMMON_TOOTH_OPTIONS = ["11", "21", "16", "26", "36", "46", "35", "45"];

export default function NewPatientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Data Pasien
  const [name, setName] = useState("");
  const [noRekamMedis, setNoRekamMedis] = useState("");
  const [tanggalLahir, setTanggalLahir] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState("Perempuan");
  const [pendidikan, setPendidikan] = useState("S1 / Diploma");
  const [pekerjaan, setPekerjaan] = useState("");

  // Diagnosa & Rencana Perawatan
  const [nomorGigi, setNomorGigi] = useState("");
  const [diagnosisPulpa, setDiagnosisPulpa] = useState(DIAGNOSIS_PULPA_OPTIONS[0].label);
  const [diagnosisApikal, setDiagnosisApikal] = useState(DIAGNOSIS_APIKAL_OPTIONS[0].label);
  const [kodeIcd, setKodeIcd] = useState(DIAGNOSIS_PULPA_OPTIONS[0].kodeIcd);
  const [jumlahKunjungan, setJumlahKunjungan] = useState(3);
  const [catatanKlinis, setCatatanKlinis] = useState("");
  const [visits, setVisits] = useState<VisitDraft[]>(() => buildVisits(3, []));

  function handlePulpaChange(label: string) {
    setDiagnosisPulpa(label);
    const found = DIAGNOSIS_PULPA_OPTIONS.find((o) => o.label === label);
    if (found) {
      setKodeIcd(found.kodeIcd);
      setJumlahKunjungan(found.defaultVisits);
      setVisits((prev) => buildVisits(found.defaultVisits, prev));
    }
  }

  function handleVisitCountChange(val: number) {
    const safeCount = Math.max(1, Math.min(12, val || 1));
    setJumlahKunjungan(safeCount);
    setVisits((prev) => buildVisits(safeCount, prev));
  }

  function updateVisit(num: number, field: "jadwalKontrol" | "fokusPerawatan", value: string) {
    setVisits((prev) =>
      prev.map((v) => (v.kunjunganKe === num ? { ...v, [field]: value } : v))
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          noRekamMedis,
          tanggalLahir,
          jenisKelamin,
          pendidikan,
          pekerjaan,
          nomorGigi,
          diagnosisPulpa,
          diagnosisApikal,
          kodeIcd,
          jumlahKunjungan,
          catatanKlinis,
          visits,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan data pasien.");
        setLoading(false);
        return;
      }
      router.push(`/admin/patients/${data.patient.id}`);
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 pb-16 max-w-5xl">
      {/* Hero Header Banner (Consistent with Dashboard & Patient List) */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-sky-200 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Poli Konservasi Gigi (Sp.KG)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Registrasi Pasien Baru
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Input data rekam medis pasien, diagnosa saluran akar, nomor elemen gigi, dan perencanaan jadwal kontrol.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/patients"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-blue-700 text-xs font-bold shadow-xs transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Daftar</span>
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Data Pasien */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">
                1
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Data Identitas &amp; Rekam Medis
                </h2>
                <p className="text-xs text-slate-500">
                  Informasi demografis dan nomor kontak pasien untuk notifikasi kontrol
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-100">
              Wajib diisi (*)
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4.5">
            {/* Nama Pasien */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Lengkap Pasien <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Aurelia Putri Santoso"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* No. Rekam Medis */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  No. Rekam Medis (RM) <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400 font-mono">Format: RM-YYYY-XXXX</span>
              </div>
              <div className="relative">
                <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={noRekamMedis}
                  onChange={(e) => setNoRekamMedis(e.target.value)}
                  placeholder="Contoh: RM-2026-0045"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm font-mono focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Tanggal Lahir */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Tanggal Lahir <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  required
                  value={tanggalLahir}
                  onChange={(e) => setTanggalLahir(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* No. HP (WhatsApp) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  No. WhatsApp Aktif <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Auto Reminder H-1
                </span>
              </div>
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

            {/* Jenis Kelamin (Segmented Modern Buttons) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Jenis Kelamin <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                {["Laki-laki", "Perempuan"].map((jk) => {
                  const isSelected = jenisKelamin === jk;
                  return (
                    <button
                      type="button"
                      key={jk}
                      onClick={() => setJenisKelamin(jk)}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        isSelected
                          ? "bg-blue-50 border-blue-500 text-blue-700 shadow-2xs ring-1 ring-blue-500"
                          : "bg-white border-slate-200/90 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                      <span>{jk}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email (Opsional) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Pasien <span className="text-slate-400 font-normal">(Opsional)</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pasien@gmail.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            {/* Pendidikan */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Pendidikan Terakhir</label>
              <select
                value={pendidikan}
                onChange={(e) => setPendidikan(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              >
                <option value="SD / SMP">SD / SMP</option>
                <option value="SMA / SMK">SMA / SMK</option>
                <option value="S1 / Diploma">S1 / Diploma</option>
                <option value="S2 / S3">S2 / S3</option>
              </select>
            </div>

            {/* Pekerjaan */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Profesi / Pekerjaan</label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                placeholder="Contoh: Guru / Karyawan Swasta"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Diagnosis & Rencana Perawatan (PSA) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-xs flex items-center justify-center border border-indigo-100">
                2
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Diagnosis Endodontik &amp; Rencana Perawatan (PSA)
                </h2>
                <p className="text-xs text-slate-500">
                  Penetapan elemen gigi, diagnosis pulpa, apikal, dan estimasi tahapan perawatan
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100">
              <Stethoscope className="w-3 h-3" /> Standar Sp.KG
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4.5">
            {/* Nomor Gigi */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Nomor Elemen Gigi (FDI) <span className="text-rose-500">*</span>
                </label>
                <span className="text-[10px] text-slate-400">Contoh: #36 (Molar Kiri Bawah)</span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
                  Gigi #
                </span>
                <input
                  type="text"
                  required
                  value={nomorGigi}
                  onChange={(e) => setNomorGigi(e.target.value)}
                  placeholder="36"
                  className="w-full pl-20 pr-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm font-bold text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
              </div>

              {/* Quick Tooth Chips */}
              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-semibold text-slate-400">Pilih Cepat:</span>
                {COMMON_TOOTH_OPTIONS.map((tooth) => (
                  <button
                    type="button"
                    key={tooth}
                    onClick={() => setNomorGigi(tooth)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold transition border ${
                      nomorGigi === tooth
                        ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    #{tooth}
                  </button>
                ))}
              </div>
            </div>

            {/* Jumlah Kunjungan & ICD Code Preview */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Kode Diagnosa (ICD-10)
                </label>
                <div className="relative">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={kodeIcd}
                    onChange={(e) => setKodeIcd(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200/90 text-sm font-mono font-bold text-indigo-700 bg-slate-50/50 focus:border-blue-500 focus:bg-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Jumlah Kunjungan <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <CalendarClock className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={jumlahKunjungan}
                    onChange={(e) => handleVisitCountChange(Number(e.target.value))}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200/90 text-sm font-extrabold text-blue-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-blue-50/30"
                  />
                </div>
              </div>
            </div>

            {/* Diagnosis Pulpa */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Diagnosis Pulpa <span className="text-rose-500">*</span>
              </label>
              <select
                value={diagnosisPulpa}
                onChange={(e) => handlePulpaChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              >
                {DIAGNOSIS_PULPA_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.label}>
                    {opt.label} ({opt.kodeIcd})
                  </option>
                ))}
              </select>
            </div>

            {/* Diagnosis Apikal */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Diagnosis Apikal <span className="text-rose-500">*</span>
              </label>
              <select
                value={diagnosisApikal}
                onChange={(e) => setDiagnosisApikal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              >
                {DIAGNOSIS_APIKAL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.label}>
                    {opt.label} ({opt.kodeIcd})
                  </option>
                ))}
              </select>
            </div>

            {/* Catatan Klinis */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Catatan Klinis Dokter / Riwayat Nyeri
              </label>
              <textarea
                rows={2}
                value={catatanKlinis}
                onChange={(e) => setCatatanKlinis(e.target.value)}
                placeholder="Tuliskan riwayat nyeri spontan, hasil tes perkusi/palpasi, vitalitas EPT/thermal, atau kondisi tambalan sementara..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Jadwal Kunjungan (1..N) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 font-bold text-xs flex items-center justify-center border border-emerald-100">
                3
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>Rencana Jadwal Kunjungan Kontrol</span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                    {jumlahKunjungan} Sesi
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Atur interval kontrol (evaluasi medikasi intrakanal optimal 7–14 hari)
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
              <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Pengingat H-1 otomatis dijadwalkan ke WhatsApp pasien</span>
            </div>
          </div>

          <div className="space-y-3.5">
            {visits.map((v) => (
              <div
                key={v.kunjunganKe}
                className="grid sm:grid-cols-12 gap-3.5 p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 items-center hover:bg-slate-50 transition"
              >
                {/* Step Badge */}
                <div className="sm:col-span-3 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {v.kunjunganKe}
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900">
                      Kunjungan Ke-{v.kunjunganKe}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {v.kunjunganKe === 1
                        ? "Tahap Awal"
                        : v.kunjunganKe === visits.length
                        ? "Tahap Akhir"
                        : "Tahap Lanjutan"}
                    </div>
                  </div>
                </div>

                {/* Tanggal & Waktu */}
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Tanggal &amp; Waktu Kontrol
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={v.jadwalKontrol}
                    onChange={(e) => updateVisit(v.kunjunganKe, "jadwalKontrol", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-800 focus:border-blue-500 outline-none"
                  />
                </div>

                {/* Fokus Perawatan */}
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Fokus Tindakan / Prosedur
                  </label>
                  <input
                    type="text"
                    required
                    value={v.fokusPerawatan}
                    onChange={(e) => updateVisit(v.kunjunganKe, "fokusPerawatan", e.target.value)}
                    placeholder="Contoh: Preparasi & Medikasi Ca(OH)2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Sistem akan langsung membuat QR Code akses dan link portal pasien setelah disimpan.</span>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Link
              href="/admin/patients"
              className="px-5 py-2.5 rounded-xl border border-slate-200/90 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              Batal
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-sm disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan Rekam Medis...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan &amp; Generate QR Code</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
