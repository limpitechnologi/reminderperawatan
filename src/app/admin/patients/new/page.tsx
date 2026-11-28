"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DIAGNOSIS_APIKAL_OPTIONS,
  DIAGNOSIS_PULPA_OPTIONS,
  getSuggestedFokus,
} from "@/lib/diagnoses";
import { ArrowLeft, CalendarPlus, Loader2, Save } from "lucide-react";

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
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/patients"
          className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Tambah Pasien Baru</h1>
          <p className="text-sm text-slate-500">
            Input data pasien, diagnosa PSA, jumlah kunjungan, dan jadwal kontrol awal.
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
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            1. Data Pasien
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nama Pasien *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Aurelia Putri"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                No. Rekam Medis *
              </label>
              <input
                type="text"
                required
                value={noRekamMedis}
                onChange={(e) => setNoRekamMedis(e.target.value)}
                placeholder="Contoh: RM-00123"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tanggal Lahir *
              </label>
              <input
                type="date"
                required
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                No. HP (WhatsApp) *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Jenis Kelamin *</label>
              <div className="flex gap-4 pt-2">
                {["Laki-laki", "Perempuan"].map((jk) => (
                  <label key={jk} className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="radio"
                      name="jenisKelamin"
                      value={jk}
                      checked={jenisKelamin === jk}
                      onChange={(e) => setJenisKelamin(e.target.value)}
                    />
                    {jk}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Email (Opsional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="pasien@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Pendidikan</label>
              <select
                value={pendidikan}
                onChange={(e) => setPendidikan(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none bg-white"
              >
                <option value="SD / SMP">SD / SMP</option>
                <option value="SMA / SMK">SMA / SMK</option>
                <option value="S1 / Diploma">S1 / Diploma</option>
                <option value="S2 / S3">S2 / S3</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Pekerjaan</label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                placeholder="Contoh: Karyawan Swasta"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Diagnosis & Rencana Perawatan */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            2. Diagnosis &amp; Rencana Perawatan (PSA)
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Diagnosis Pulpa *
              </label>
              <select
                value={diagnosisPulpa}
                onChange={(e) => handlePulpaChange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none bg-white"
              >
                {DIAGNOSIS_PULPA_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.label}>
                    {opt.label} ({opt.kodeIcd})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Diagnosis Apikal *
              </label>
              <select
                value={diagnosisApikal}
                onChange={(e) => setDiagnosisApikal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none bg-white"
              >
                {DIAGNOSIS_APIKAL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.label}>
                    {opt.label} ({opt.kodeIcd})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Nomor Gigi *</label>
              <input
                type="text"
                required
                value={nomorGigi}
                onChange={(e) => setNomorGigi(e.target.value)}
                placeholder="Contoh: 16 / 36 / 46"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Kode ICD</label>
                <input
                  type="text"
                  value={kodeIcd}
                  onChange={(e) => setKodeIcd(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Jumlah Kunjungan *
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={jumlahKunjungan}
                  onChange={(e) => handleVisitCountChange(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-blue-700 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 mb-1">Catatan Klinis</label>
              <textarea
                rows={2}
                value={catatanKlinis}
                onChange={(e) => setCatatanKlinis(e.target.value)}
                placeholder="Catatan klinis awal dokter..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Jadwal Kunjungan (1..N) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CalendarPlus className="w-4 h-4 text-blue-600" />
              3. Penjadwalan Kunjungan ({jumlahKunjungan} Kunjungan)
            </h2>
            <span className="text-xs text-slate-500">
              Pengingat H-1 otomatis dijadwalkan untuk setiap kunjungan
            </span>
          </div>

          <div className="space-y-3">
            {visits.map((v) => (
              <div
                key={v.kunjunganKe}
                className="grid sm:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 items-center"
              >
                <div className="sm:col-span-2 font-bold text-sm text-blue-900">
                  Kunjungan {v.kunjunganKe}
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Tanggal &amp; Jam Kontrol
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={v.jadwalKontrol}
                    onChange={(e) => updateVisit(v.kunjunganKe, "jadwalKontrol", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Fokus Perawatan / Tindakan
                  </label>
                  <input
                    type="text"
                    required
                    value={v.fokusPerawatan}
                    onChange={(e) => updateVisit(v.kunjunganKe, "fokusPerawatan", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link
            href="/admin/patients"
            className="px-5 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-md disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Simpan &amp; Generate QR Code
          </button>
        </div>
      </form>
    </div>
  );
}
