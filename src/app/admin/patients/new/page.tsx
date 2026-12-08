"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DIAGNOSIS_APIKAL_OPTIONS,
  DIAGNOSIS_PULPA_OPTIONS,
  getSuggestedFokus,
  type DiagnosisOption,
} from "@/lib/diagnoses";
import { DiagnosisCombobox } from "@/components/admin/DiagnosisCombobox";
import { ArrowLeft, CalendarPlus, Eye, EyeOff, KeyRound, Loader2, Save, Stethoscope, UserRound } from "lucide-react";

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

const inputCls =
  "w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm transition";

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
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [jenisKelamin, setJenisKelamin] = useState("Perempuan");
  const [pendidikan, setPendidikan] = useState("S1 / Diploma");
  const [pekerjaan, setPekerjaan] = useState("");

  // Diagnosa & Rencana Perawatan
  const [nomorGigi, setNomorGigi] = useState("");
  const [diagnosisPulpa, setDiagnosisPulpa] = useState(DIAGNOSIS_PULPA_OPTIONS[0].label);
  const [diagnosisApikal, setDiagnosisApikal] = useState(DIAGNOSIS_APIKAL_OPTIONS[0].label);
  const [kodeIcd, setKodeIcd] = useState(DIAGNOSIS_PULPA_OPTIONS[0].kodeIcd);
  const [selectedGuide, setSelectedGuide] = useState<DiagnosisOption | null>(
    DIAGNOSIS_PULPA_OPTIONS[0]
  );
  const [jumlahKunjungan, setJumlahKunjungan] = useState(3);
  const [catatanKlinis, setCatatanKlinis] = useState("");
  const [visits, setVisits] = useState<VisitDraft[]>(() => buildVisits(3, []));

  function handleSelectPulpaOption(opt: DiagnosisOption) {
    setKodeIcd(opt.kodeIcd);
    setSelectedGuide(opt);
    setJumlahKunjungan(opt.defaultVisits);
    setVisits((prev) => buildVisits(opt.defaultVisits, prev));
  }

  function handleSelectApikalOption(opt: DiagnosisOption) {
    setKodeIcd(opt.kodeIcd);
    setSelectedGuide(opt);
    setJumlahKunjungan(opt.defaultVisits);
    setVisits((prev) => buildVisits(opt.defaultVisits, prev));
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
    const finalPulpa = diagnosisPulpa.trim();
    const finalApikal = diagnosisApikal.trim();

    if (!finalPulpa || !finalApikal) {
      setError("Mohon isi Diagnosis Pulpa dan Diagnosis Apikal.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          password: password.trim() || undefined,
          noRekamMedis,
          tanggalLahir,
          jenisKelamin,
          pendidikan,
          pekerjaan,
          nomorGigi,
          diagnosisPulpa: finalPulpa,
          diagnosisApikal: finalApikal,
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
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start sm:items-center gap-3.5">
        <Link
          href="/admin/patients"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 shadow-sm shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tambah Pasien Baru
          </h1>
          <p className="text-sm text-slate-500">
            Input data pasien, diagnosis kasus PSA, rencana jumlah kunjungan, dan jadwal kontrol awal.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: Data Pasien */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center">
              1
            </span>
            <div className="flex items-center gap-2">
              <UserRound className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Data Pasien</h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nama Pasien *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Aurelia Putri"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                No. Rekam Medis *
              </label>
              <input
                type="text"
                required
                value={noRekamMedis}
                onChange={(e) => setNoRekamMedis(e.target.value)}
                placeholder="Contoh: RM-00123"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Tanggal Lahir *
              </label>
              <input
                type="date"
                required
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                No. HP (WhatsApp) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className={inputCls}
              />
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
                    className={`py-2.5 px-3 rounded-xl border text-sm font-semibold transition ${
                      jenisKelamin === jk
                        ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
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
                Email <span className="text-slate-400 font-normal normal-case">(opsional)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pasien@email.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Pendidikan
              </label>
              <select
                value={pendidikan}
                onChange={(e) => setPendidikan(e.target.value)}
                className={inputCls}
              >
                <option value="SD / SMP">SD / SMP</option>
                <option value="SMA / SMK">SMA / SMK</option>
                <option value="S1 / Diploma">S1 / Diploma</option>
                <option value="S2 / S3">S2 / S3</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Pekerjaan
              </label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                placeholder="Contoh: Karyawan Swasta"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Kata Sandi Akun Pasien{" "}
                <span className="text-slate-400 font-normal normal-case">
                  (opsional — default: pasien123)
                </span>
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  placeholder="Minimal 6 karakter atau kosongkan untuk sandi bawaan (pasien123)"
                  className={`${inputCls} pl-10 pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-lg"
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Kata sandi ini akan tampil di kartu QR Admin serta halaman Profil Pasien setelah scan QR agar pasien dapat login manual via Email / No. HP.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Diagnosis & Rencana Perawatan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center">
              2
            </span>
            <div className="flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">
                Diagnosis &amp; Rencana Perawatan (PSA)
              </h2>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <DiagnosisCombobox
              label="Diagnosis Pulpa / Karies (K02 / K04)"
              required
              value={diagnosisPulpa}
              options={DIAGNOSIS_PULPA_OPTIONS}
              placeholder="Cari atau ketik diagnosis / kode K02 atau K04..."
              onChange={setDiagnosisPulpa}
              onSelectOption={handleSelectPulpaOption}
            />
            <DiagnosisCombobox
              label="Diagnosis Apikal / Periradikuler (K04)"
              required
              value={diagnosisApikal}
              options={DIAGNOSIS_APIKAL_OPTIONS}
              placeholder="Cari atau ketik diagnosis periapikal / K04..."
              onChange={setDiagnosisApikal}
              onSelectOption={handleSelectApikalOption}
            />
            {selectedGuide && (selectedGuide.acuanTindakan || selectedGuide.catatanKunjungan) && (
              <div className="sm:col-span-2 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs space-y-1">
                <p className="font-bold text-blue-950">
                  Acuan Klinis ({selectedGuide.kodeIcd} — {selectedGuide.label}):
                </p>
                {selectedGuide.acuanTindakan && (
                  <p className="text-slate-700">
                    <span className="font-semibold">Tindakan:</span> {selectedGuide.acuanTindakan}
                  </p>
                )}
                {selectedGuide.catatanKunjungan && (
                  <p className="text-slate-600">
                    <span className="font-semibold">Rekomendasi Kunjungan:</span>{" "}
                    {selectedGuide.catatanKunjungan}
                  </p>
                )}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Nomor Gigi *
              </label>
              <input
                type="text"
                required
                value={nomorGigi}
                onChange={(e) => setNomorGigi(e.target.value)}
                placeholder="Contoh: 16 / 36 / 46"
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Kode ICD
                </label>
                <input
                  type="text"
                  value={kodeIcd}
                  onChange={(e) => setKodeIcd(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                  Jumlah Kunjungan *
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={jumlahKunjungan}
                  onChange={(e) => handleVisitCountChange(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-blue-50/40 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm font-bold text-blue-700 transition"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Catatan Klinis
              </label>
              <textarea
                rows={2}
                value={catatanKlinis}
                onChange={(e) => setCatatanKlinis(e.target.value)}
                placeholder="Catatan klinis awal dokter..."
                className={inputCls}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Jadwal Kunjungan (1..N) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center">
                3
              </span>
              <div className="flex items-center gap-2">
                <CalendarPlus className="w-4 h-4 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Penjadwalan Kunjungan ({jumlahKunjungan} Kunjungan)
                </h2>
              </div>
            </div>
            <span className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
              Pengingat H-1 otomatis dijadwalkan
            </span>
          </div>

          <div className="space-y-3">
            {visits.map((v) => (
              <div
                key={v.kunjunganKe}
                className="grid sm:grid-cols-12 gap-3 p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 items-center"
              >
                <div className="sm:col-span-2 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {v.kunjunganKe}
                  </span>
                  <span className="font-bold text-sm text-slate-900">Kunjungan {v.kunjunganKe}</span>
                </div>
                <div className="sm:col-span-5 min-w-0">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Tanggal &amp; Jam Kontrol
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={v.jadwalKontrol}
                    onChange={(e) => updateVisit(v.kunjunganKe, "jadwalKontrol", e.target.value)}
                    className="w-full min-w-0 max-w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none text-sm"
                  />
                </div>
                <div className="sm:col-span-5 min-w-0">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Fokus Perawatan / Tindakan
                  </label>
                  <input
                    type="text"
                    required
                    value={v.fokusPerawatan}
                    onChange={(e) => updateVisit(v.kunjunganKe, "fokusPerawatan", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:border-blue-500 outline-none text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-1">
          <Link
            href="/admin/patients"
            className="w-full sm:w-auto text-center px-5 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 disabled:opacity-60 transition"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan &amp; Generate QR Code
          </button>
        </div>
      </form>
    </div>
  );
}
