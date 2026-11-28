"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Building,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Loader2,
  MessageCircle,
  Phone,
  Radio,
  Save,
  Settings,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stethoscope,
  Tag,
} from "lucide-react";

export default function AdminSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Clinic info
  const [namaKlinik, setNamaKlinik] = useState("");
  const [unitPoli, setUnitPoli] = useState("");
  const [alamatKlinik, setAlamatKlinik] = useState("");
  const [teleponKlinik, setTeleponKlinik] = useState("");
  const [jamPraktik, setJamPraktik] = useState("");

  // WhatsApp
  const [gatewayStatus, setGatewayStatus] = useState("CONNECTED");
  const [autoReminderH1, setAutoReminderH1] = useState(true);
  const [jamKirimReminder, setJamKirimReminder] = useState("09:00");
  const [pesanTemplate, setPesanTemplate] = useState("");

  // Clinical Protocols
  const [intervalMedikasiHari, setIntervalMedikasiHari] = useState(14);
  const [maksimalReschedule, setMaksimalReschedule] = useState(2);
  const [ambangNoShowHari, setAmbangNoShowHari] = useState(7);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.settings) {
            setNamaKlinik(data.settings.namaKlinik || "");
            setUnitPoli(data.settings.unitPoli || "");
            setAlamatKlinik(data.settings.alamatKlinik || "");
            setTeleponKlinik(data.settings.teleponKlinik || "");
            setJamPraktik(data.settings.jamPraktik || "");
            setGatewayStatus(data.settings.gatewayStatus || "CONNECTED");
            setAutoReminderH1(data.settings.autoReminderH1 ?? true);
            setJamKirimReminder(data.settings.jamKirimReminder || "09:00");
            setPesanTemplate(data.settings.pesanTemplate || "");
            setIntervalMedikasiHari(data.settings.intervalMedikasiHari || 14);
            setMaksimalReschedule(data.settings.maksimalReschedule || 2);
            setAmbangNoShowHari(data.settings.ambangNoShowHari || 7);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaKlinik,
          unitPoli,
          alamatKlinik,
          teleponKlinik,
          jamPraktik,
          autoReminderH1,
          jamKirimReminder,
          pesanTemplate,
          intervalMedikasiHari: Number(intervalMedikasiHari),
          maksimalReschedule: Number(maksimalReschedule),
          ambangNoShowHari: Number(ambangNoShowHari),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan pengaturan.");
        setSaving(false);
        return;
      }

      setSuccessMsg("Konfigurasi sistem & klinik berhasil disimpan.");
      router.refresh();
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  function insertTag(tag: string) {
    setPesanTemplate((prev) => `${prev} ${tag}`);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-xs font-semibold">Memuat pengaturan sistem...</span>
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
              <span>Sistem Informasi Klinis SmileCare</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Pengaturan Klinik &amp; Sistem PSA
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Konfigurasi gateway pengingat WhatsApp otomatis, parameter protokol klinis endodontik, dan informasi faskes.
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

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Section 1: WhatsApp Gateway & Auto-Reminder */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 font-bold text-xs flex items-center justify-center border border-emerald-100">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Otomatisasi WhatsApp &amp; Gateway Notifikasi
                </h3>
                <p className="text-xs text-slate-500">
                  Kirim pengingat H-1 otomatis sebelum jadwal medikasi intrakanal tiba
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Gateway Aktif</span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Toggle Switch */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <div>
                <div className="font-bold text-xs text-slate-900">
                  Aktifkan Pengingat Otomatis H-1 (Auto-Reminder)
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sistem otomatis menembak pesan konfirmasi ke nomor WhatsApp pasien H-1 sebelum kontrol.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoReminderH1}
                  onChange={(e) => setAutoReminderH1(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Waktu Eksekusi Pengiriman H-1
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    value={jamKirimReminder}
                    onChange={(e) => setJamKirimReminder(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Protokol Pesan WhatsApp
                </label>
                <input
                  type="text"
                  readOnly
                  value="Endodontic Recall & Cavity Leakage Prevention Protocol"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-600 cursor-not-allowed outline-none"
                />
              </div>
            </div>

            {/* Template Pesan */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Template Pesan Pengingat WhatsApp
                </label>
                <span className="text-[10px] text-slate-400">Klik tag untuk menambahkan</span>
              </div>
              <textarea
                rows={4}
                value={pesanTemplate}
                onChange={(e) => setPesanTemplate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-xs sm:text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900 font-mono leading-relaxed"
              />

              {/* Tag Insertion Buttons */}
              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-semibold text-slate-400">Variabel Dinamis:</span>
                {[
                  "{NAMA_PASIEN}",
                  "{NOMOR_GIGI}",
                  "{KUNJUNGAN_KE}",
                  "{JADWAL_KONTROL}",
                  "{KLINIK}",
                ].map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => insertTag(tag)}
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80 transition"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Clinical Protocols Endodontik */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">
                2
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Parameter Protokol Klinis PSA (Sp.KG)
                </h3>
                <p className="text-xs text-slate-500">
                  Standar interval medikasi intrakanal, ambang no-show, dan toleransi jadwal ulang
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100">
              Standar AAE / Sp.KG
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-4.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Interval Medikasi Intrakanal
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={3}
                  max={30}
                  value={intervalMedikasiHari}
                  onChange={(e) => setIntervalMedikasiHari(Number(e.target.value))}
                  className="w-full pr-14 pl-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm font-bold text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  Hari
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Rekomendasi Ca(OH)2: 7–14 hari</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Batas Reschedule per Sesi
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={maksimalReschedule}
                  onChange={(e) => setMaksimalReschedule(Number(e.target.value))}
                  className="w-full pr-14 pl-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm font-bold text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  Kali
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Mencegah kebocoran tumpatan</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ambang Peringatan No-Show
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={ambangNoShowHari}
                  onChange={(e) => setAmbangNoShowHari(Number(e.target.value))}
                  className="w-full pr-14 pl-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm font-bold text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  Hari
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1">Status merah di tabel notifikasi</p>
            </div>
          </div>
        </div>

        {/* Section 3: Data Faskes & Jam Layanan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-xs flex items-center justify-center border border-indigo-100">
                3
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Profil Faskes &amp; Kontak Layanan
                </h3>
                <p className="text-xs text-slate-500">
                  Informasi fasilitas yang dicantumkan pada kartu rekam medis dan portal pasien
                </p>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nama Fasilitas Pelayanan Kesehatan
              </label>
              <input
                type="text"
                value={namaKlinik}
                onChange={(e) => setNamaKlinik(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Departemen / Unit Poli
              </label>
              <input
                type="text"
                value={unitPoli}
                onChange={(e) => setUnitPoli(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                No. Telepon / Helpdesk Klinik
              </label>
              <input
                type="text"
                value={teleponKlinik}
                onChange={(e) => setTeleponKlinik(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Jam Operasional Praktik
              </label>
              <input
                type="text"
                value={jamPraktik}
                onChange={(e) => setJamPraktik(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Alamat Lengkap Fasilitas
              </label>
              <input
                type="text"
                value={alamatKlinik}
                onChange={(e) => setAlamatKlinik(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200/90 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition bg-slate-50/30 focus:bg-white text-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Pengaturan langsung diterapkan secara real-time pada seluruh sistem antrean &amp; reminder.</span>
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
                  <span>Menyimpan Pengaturan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Pengaturan Sistem</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
