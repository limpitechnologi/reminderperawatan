"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Calendar,
  Download,
  Edit3,
  History,
  Plus,
  Printer,
  QrCode,
  User,
} from "lucide-react";

interface VisitItem {
  id: number;
  kunjunganKe: number;
  jadwalKontrol: string;
  tanggalHadir: string | null;
  fokusPerawatan: string;
  statusKehadiran: string;
  jumlahReschedule: number;
  catatanKlinis: string | null;
}

interface PatientData {
  id: number;
  noRekamMedis: string;
  tanggalLahir: string;
  jenisKelamin: string;
  pendidikan: string | null;
  pekerjaan: string | null;
  qrToken: string;
  user: { id: number; name: string; email: string | null; phone: string };
  treatments: Array<{
    id: number;
    nomorGigi: string;
    diagnosisPulpa: string;
    diagnosisApikal: string;
    kodeIcd: string;
    jumlahKunjungan: number;
    status: string;
    catatanKlinis: string | null;
    visits: VisitItem[];
  }>;
  activityLogs: Array<{
    id: number;
    jenisAktivitas: string;
    waktuAkses: string;
  }>;
}

const STATUS_BADGE: Record<string, string> = {
  TERJADWAL: "bg-blue-100 text-blue-700",
  HADIR_TEPAT_WAKTU: "bg-emerald-100 text-emerald-700",
  RESCHEDULE: "bg-amber-100 text-amber-700",
  HADIR_RESCHEDULE: "bg-teal-100 text-teal-700",
  NO_SHOW: "bg-rose-100 text-rose-700",
};

export function PatientDetailClient({ patient }: { patient: PatientData }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"visits" | "qr" | "info" | "history">("visits");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [editingVisit, setEditingVisit] = useState<VisitItem | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editSchedule, setEditSchedule] = useState("");
  const [editFokus, setEditFokus] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");

  const [showAddVisit, setShowAddVisit] = useState(false);
  const [newSchedule, setNewSchedule] = useState("");
  const [newFokus, setNewFokus] = useState("Kontrol Lanjutan");

  const treatment = patient.treatments[0];
  const qrUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/q/${patient.qrToken}`
      : `/q/${patient.qrToken}`;

  useEffect(() => {
    QRCode.toDataURL(qrUrl, { width: 280, margin: 2 }).then(setQrDataUrl);
  }, [qrUrl]);

  function openEdit(v: VisitItem) {
    setModalError("");
    setEditingVisit(v);
    setEditStatus(v.statusKehadiran);
    const d = new Date(v.jadwalKontrol);
    const pad = (n: number) => String(n).padStart(2, "0");
    setEditSchedule(
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    );
    setEditFokus(v.fokusPerawatan);
    setEditNotes(v.catatanKlinis || "");
  }

  async function saveVisitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingVisit) return;
    setSaving(true);
    setModalError("");
    try {
      const res = await fetch(`/api/admin/visits/${editingVisit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusKehadiran: editStatus,
          jadwalKontrol: editSchedule,
          fokusPerawatan: editFokus,
          catatanKlinis: editNotes,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setModalError(data.error || "Gagal memperbarui jadwal kunjungan.");
        setSaving(false);
        return;
      }
      setSaving(false);
      setEditingVisit(null);
      router.refresh();
    } catch {
      setModalError("Terjadi kesalahan jaringan.");
      setSaving(false);
    }
  }

  async function handleAddVisit(e: React.FormEvent) {
    e.preventDefault();
    if (!treatment) return;
    setSaving(true);
    setModalError("");
    try {
      const res = await fetch("/api/admin/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          treatmentId: treatment.id,
          jadwalKontrol: newSchedule,
          fokusPerawatan: newFokus,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setModalError(data.error || "Gagal menambah jadwal kunjungan.");
        setSaving(false);
        return;
      }
      setSaving(false);
      setShowAddVisit(false);
      router.refresh();
    } catch {
      setModalError("Terjadi kesalahan jaringan.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/patients"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-extrabold text-slate-900">{patient.user.name}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  treatment?.status === "COMPLETED"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {treatment?.status === "COMPLETED" ? "Selesai" : "On-Progress"}
              </span>
            </div>
            <p className="text-sm text-slate-500">
              No. RM: {patient.noRekamMedis} •{" "}
              {treatment
                ? `${treatment.diagnosisPulpa} (${treatment.jumlahKunjungan} Kunjungan)`
                : "Belum ada rencana perawatan"}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 no-print">
        {[
          { id: "visits", label: "Jadwal & Kunjungan", icon: Calendar },
          { id: "qr", label: "QR Code Pasien", icon: QrCode },
          { id: "info", label: "Informasi Pasien", icon: User },
          { id: "history", label: "Riwayat Akses", icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-slate-900 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab: Visits */}
      {activeTab === "visits" && treatment && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Jadwal &amp; Riwayat Kunjungan</h2>
              <p className="text-xs text-slate-500">
                Gigi {treatment.nomorGigi} • {treatment.diagnosisPulpa} / {treatment.diagnosisApikal} ({treatment.kodeIcd})
              </p>
            </div>
            <button
              onClick={() => setShowAddVisit(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              Tambah Jadwal
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-bold border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Kunjungan</th>
                  <th className="px-4 py-3">Jadwal Kontrol</th>
                  <th className="px-4 py-3">Tindakan / Fokus</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Catatan Klinis</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {treatment.visits.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      Kunjungan {v.kunjunganKe}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {new Date(v.jadwalKontrol).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{v.fokusPerawatan}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold ${
                          STATUS_BADGE[v.statusKehadiran] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {v.statusKehadiran.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 max-w-xs truncate">
                      {v.catatanKlinis || "-"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => openEdit(v)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Ubah / Verifikasi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: QR Code */}
      {activeTab === "qr" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-lg mx-auto text-center space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Kartu QR Code Pasien</h2>
            <p className="text-xs text-slate-500 mt-1">
              Berikan QR Code ini kepada pasien untuk mengakses jadwal kontrol &amp; edukasi SmileCare.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-sky-50 border border-sky-200 inline-block">
            {qrDataUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt="QR Code Pasien" className="w-56 h-56 mx-auto rounded-xl" />
            )}
            <p className="mt-3 font-bold text-slate-900">{patient.user.name}</p>
            <p className="text-xs text-slate-600">No. RM: {patient.noRekamMedis}</p>
          </div>

          <p className="text-xs font-mono text-slate-400 break-all">{qrUrl}</p>

          <div className="flex justify-center gap-3 no-print">
            <a
              href={qrDataUrl}
              download={`QR-${patient.noRekamMedis}-${patient.user.name}.png`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              Unduh QR Code
            </a>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              <Printer className="w-4 h-4" />
              Cetak
            </button>
          </div>
        </div>
      )}

      {/* Tab: Info */}
      {activeTab === "info" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Nama Lengkap</p>
            <p className="font-semibold text-slate-900">{patient.user.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">No. Rekam Medis</p>
            <p className="font-semibold text-slate-900">{patient.noRekamMedis}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">No. HP / WhatsApp</p>
            <p className="font-semibold text-slate-900">{patient.user.phone}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Tanggal Lahir</p>
            <p className="font-semibold text-slate-900">
              {new Date(patient.tanggalLahir).toLocaleDateString("id-ID")}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Jenis Kelamin</p>
            <p className="font-semibold text-slate-900">{patient.jenisKelamin}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pendidikan / Pekerjaan</p>
            <p className="font-semibold text-slate-900">
              {patient.pendidikan || "-"} / {patient.pekerjaan || "-"}
            </p>
          </div>
        </div>
      )}

      {/* Tab: History */}
      {activeTab === "history" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Log Aktivitas Pasien</h2>
          {patient.activityLogs.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada aktivitas tercatat.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {patient.activityLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">{log.jenisAktivitas}</span>
                  <span className="text-xs text-slate-500">
                    {new Date(log.waktuAkses).toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Edit Visit */}
      {editingVisit && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={saveVisitEdit}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Verifikasi Kunjungan ke-{editingVisit.kunjunganKe}
            </h3>
            {modalError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                {modalError}
              </p>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Status Kehadiran
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="TERJADWAL">Terjadwal</option>
                <option value="HADIR_TEPAT_WAKTU">Hadir Tepat Waktu</option>
                <option value="RESCHEDULE">Reschedule</option>
                <option value="HADIR_RESCHEDULE">Hadir Reschedule</option>
                <option value="NO_SHOW">No Show (Tidak Hadir)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Jadwal Kontrol
              </label>
              <input
                type="datetime-local"
                value={editSchedule}
                onChange={(e) => setEditSchedule(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tindakan / Fokus Perawatan
              </label>
              <input
                type="text"
                value={editFokus}
                onChange={(e) => setEditFokus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Catatan Klinis
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingVisit(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Add Visit */}
      {showAddVisit && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddVisit}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="text-lg font-bold text-slate-900">Tambah Jadwal Kunjungan</h3>
            {modalError && (
              <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                {modalError}
              </p>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Tanggal &amp; Jam Kontrol
              </label>
              <input
                type="datetime-local"
                required
                value={newSchedule}
                onChange={(e) => setNewSchedule(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Fokus Perawatan
              </label>
              <input
                type="text"
                required
                value={newFokus}
                onChange={(e) => setNewFokus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddVisit(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700"
              >
                {saving ? "Menambahkan..." : "Tambah"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
