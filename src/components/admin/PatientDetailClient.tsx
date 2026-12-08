"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import type { AdminQuizQuestionDTO } from "@/lib/quiz-store";
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Edit3,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Plus,
  Printer,
  QrCode,
  User,
  XCircle,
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
  accessPassword?: string | null;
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
    quizSubmission?: {
      id: number;
      score: number;
      totalQuestions: number;
      submittedAt: string;
      answers: Record<string, string>;
    } | null;
  }>;
  activityLogs: Array<{
    id: number;
    jenisAktivitas: string;
    waktuAkses: string;
  }>;
}

const STATUS_DISPLAY: Record<string, { label: string; cls: string }> = {
  TERJADWAL: { label: "Terjadwal", cls: "bg-blue-100 text-blue-700" },
  HADIR_TEPAT_WAKTU: { label: "Selesai", cls: "bg-emerald-100 text-emerald-700" },
  RESCHEDULE: { label: "Reschedule", cls: "bg-amber-100 text-amber-700" },
  HADIR_RESCHEDULE: { label: "Selesai", cls: "bg-teal-100 text-teal-700" },
  NO_SHOW: { label: "Belum / Tidak Hadir", cls: "bg-rose-100 text-rose-700" },
};

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function PatientDetailClient({
  patient,
  quizQuestions,
}: {
  patient: PatientData;
  quizQuestions: AdminQuizQuestionDTO[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"info" | "visits" | "quiz" | "qr" | "history">("visits");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [editingVisit, setEditingVisit] = useState<VisitItem | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editSchedule, setEditSchedule] = useState("");
  const [editFokus, setEditFokus] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [showAddVisit, setShowAddVisit] = useState(false);
  const [newSchedule, setNewSchedule] = useState("");
  const [newFokus, setNewFokus] = useState("Kontrol Lanjutan");
  const [showAccessPw, setShowAccessPw] = useState(false);

  const treatment = patient.treatments[0];
  const qrUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/q/${patient.qrToken}`
      : `/q/${patient.qrToken}`;

  useEffect(() => {
    QRCode.toDataURL(qrUrl, { width: 280, margin: 2 }).then(setQrDataUrl);
  }, [qrUrl]);

  function openEdit(v: VisitItem) {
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
    await fetch(`/api/admin/visits/${editingVisit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        statusKehadiran: editStatus,
        jadwalKontrol: editSchedule,
        fokusPerawatan: editFokus,
        catatanKlinis: editNotes,
      }),
    });
    setSaving(false);
    setEditingVisit(null);
    router.refresh();
  }

  async function handleAddVisit(e: React.FormEvent) {
    e.preventDefault();
    if (!treatment) return;
    setSaving(true);
    await fetch("/api/admin/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        treatmentId: treatment.id,
        jadwalKontrol: newSchedule,
        fokusPerawatan: newFokus,
      }),
    });
    setSaving(false);
    setShowAddVisit(false);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {/* Top Back + Page Heading */}
      <div className="flex items-start sm:items-center gap-3.5 no-print">
        <Link
          href="/admin/patients"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 shadow-sm shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Detail Pasien
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Informasi klinis, jadwal kunjungan, QR Code akses, dan riwayat aktivitas.
          </p>
        </div>
      </div>

      {/* Unified Card Header + Underlined Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 via-white to-white no-print">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-600 text-white font-extrabold text-base sm:text-lg flex items-center justify-center shrink-0 shadow-sm shadow-blue-600/20">
              {getInitials(patient.user.name) || "PS"}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 truncate">{patient.user.name}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                No. Rekam Medis:{" "}
                <span className="font-mono font-bold text-slate-700">{patient.noRekamMedis}</span>
              </p>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                {treatment
                  ? `${treatment.diagnosisPulpa} – ${treatment.jumlahKunjungan} Kunjungan (Gigi ${treatment.nomorGigi})`
                  : "Belum ada rencana perawatan"}
              </p>
            </div>
          </div>

          <span
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 whitespace-nowrap ${
              treatment?.status === "COMPLETED"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-sky-100 text-sky-700"
            }`}
          >
            {treatment?.status === "COMPLETED" ? "Selesai" : "On-Progress"}
          </span>
        </div>

        {/* Underlined Tab Bar */}
        <div className="flex overflow-x-auto border-b border-slate-200 px-3 sm:px-6 gap-1 no-print">
          {[
            { id: "info", label: "Informasi Pasien", icon: User },
            { id: "visits", label: "Jadwal & Kunjungan", icon: Calendar },
            { id: "quiz", label: "Hasil Kuis", icon: ClipboardCheck },
            { id: "qr", label: "QR Code", icon: QrCode },
            { id: "history", label: "Riwayat", icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-3.5 text-xs sm:text-sm font-bold border-b-2 transition -mb-px whitespace-nowrap shrink-0 ${
                  isActive
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Info */}
        {activeTab === "info" && (
          <div className="p-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {[
              { label: "Nama Lengkap", value: patient.user.name },
              { label: "No. Rekam Medis", value: patient.noRekamMedis, mono: true },
              { label: "No. HP / WhatsApp", value: patient.user.phone },
              { label: "Email", value: patient.user.email || "-" },
              {
                label: "Tanggal Lahir",
                value: new Date(patient.tanggalLahir).toLocaleDateString("id-ID"),
              },
              { label: "Jenis Kelamin", value: patient.jenisKelamin },
              {
                label: "Pendidikan / Pekerjaan",
                value: `${patient.pendidikan || "-"} / ${patient.pekerjaan || "-"}`,
              },
              ...(treatment
                ? [
                    {
                      label: "Diagnosa Pulpa & Apikal",
                      value: `${treatment.diagnosisPulpa} / ${treatment.diagnosisApikal}`,
                    },
                    {
                      label: "Kode ICD & Nomor Gigi",
                      value: `${treatment.kodeIcd} • Gigi ${treatment.nomorGigi}`,
                    },
                  ]
                : []),
            ].map((field) => (
              <div
                key={field.label}
                className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/70"
              >
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {field.label}
                </p>
                <p
                  className={`font-bold text-slate-900 mt-1 ${
                    field.mono ? "font-mono text-xs" : ""
                  }`}
                >
                  {field.value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Visits */}
        {activeTab === "visits" && (
          <div className="p-6 space-y-4">
            {!treatment ? (
              <p className="text-sm text-slate-500 text-center py-8">
                Pasien belum memiliki rencana perawatan PSA.
              </p>
            ) : (
              <>
                {/* Mobile Visit Cards */}
                <div className="md:hidden space-y-3">
                  {treatment.visits.map((v) => {
                    const st = STATUS_DISPLAY[v.statusKehadiran] || {
                      label: v.statusKehadiran.replace(/_/g, " "),
                      cls: "bg-slate-100 text-slate-700",
                    };
                    return (
                      <div
                        key={v.id}
                        className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900">
                            Kunjungan {v.kunjunganKe}
                          </span>
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${st.cls}`}>
                            {st.label}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-700">{v.fokusPerawatan}</p>
                        {v.catatanKlinis && (
                          <p className="text-xs text-slate-500">Catatan: {v.catatanKlinis}</p>
                        )}
                        <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                          <span className="font-semibold text-slate-700">
                            {new Date(v.jadwalKontrol).toLocaleDateString("id-ID", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            •{" "}
                            {new Date(v.jadwalKontrol).toLocaleTimeString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          <button
                            onClick={() => openEdit(v)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Ubah
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-500 font-bold border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3">Kunjungan</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Tindakan</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Catatan</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {treatment.visits.map((v) => {
                        const st = STATUS_DISPLAY[v.statusKehadiran] || {
                          label: v.statusKehadiran.replace(/_/g, " "),
                          cls: "bg-slate-100 text-slate-700",
                        };
                        return (
                          <tr key={v.id} className="hover:bg-slate-50/70 transition">
                            <td className="px-4 py-3.5 font-bold text-slate-900 whitespace-nowrap">
                              Kunjungan {v.kunjunganKe}
                            </td>
                            <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                              <p className="font-semibold">
                                {new Date(v.jadwalKontrol).toLocaleDateString("id-ID", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {new Date(v.jadwalKontrol).toLocaleTimeString("id-ID", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </td>
                            <td className="px-4 py-3.5 text-slate-700 font-medium">
                              {v.fokusPerawatan}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${st.cls}`}
                              >
                                {st.label}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 text-xs text-slate-500 max-w-xs truncate">
                              {v.catatanKlinis || "-"}
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              <button
                                onClick={() => openEdit(v)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 whitespace-nowrap transition"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Ubah
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => setShowAddVisit(true)}
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 shadow-sm transition"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah / Atur Ulang Jadwal
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab: Quiz Results (Doctor / Researcher View with Answer Key) */}
        {activeTab === "quiz" && (
          <div className="p-5 sm:p-6 space-y-5">
            {!treatment ? (
              <p className="text-sm text-slate-500 text-center py-8">
                Pasien belum memiliki rencana perawatan PSA.
              </p>
            ) : !treatment.quizSubmission ? (
              <div className="py-10 text-center space-y-2.5 max-w-md mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                  <ClipboardCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {treatment.status === "COMPLETED"
                    ? "Pasien Belum Mengisi Kuis Pemahaman"
                    : "Kuis Belum Terbuka"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {treatment.status === "COMPLETED"
                    ? "Seluruh kunjungan kontrol telah selesai. Kuis pemahaman sudah aktif di portal pasien."
                    : "Kuis pemahaman akhir perawatan otomatis terbuka setelah seluruh kunjungan kontrol berstatus selesai."}
                </p>
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-extrabold text-emerald-950">
                        Kuis Pemahaman PSA Telah Dikerjakan
                      </p>
                      <p className="text-xs text-emerald-800/80 mt-0.5">
                        Dikirim pada:{" "}
                        {new Date(treatment.quizSubmission.submittedAt).toLocaleString("id-ID", {
                          dateStyle: "long",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-white border border-emerald-200 text-center shrink-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Skor Akhir
                    </p>
                    <p className="text-xl font-extrabold text-emerald-700">
                      {treatment.quizSubmission.score} / {treatment.quizSubmission.totalQuestions}{" "}
                      <span className="text-xs font-bold text-slate-500">
                        (
                        {Math.round(
                          (treatment.quizSubmission.score /
                            treatment.quizSubmission.totalQuestions) *
                            100
                        )}
                        %)
                      </span>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {quizQuestions.map((q, idx) => {
                    const ansMap = treatment.quizSubmission!.answers;
                    const patientAnswer =
                      ansMap[String(q.id)] ?? ansMap[String(q.orderNumber)] ?? "-";
                    const correctKey = q.correctOption;
                    const isCorrect = patientAnswer === correctKey;
                    const patientOption = q.options.find((o) => o.key === patientAnswer);
                    const correctOption = q.options.find((o) => o.key === correctKey);

                    return (
                      <div
                        key={q.id}
                        className={`p-4 rounded-2xl border space-y-2 ${
                          isCorrect
                            ? "border-emerald-200/80 bg-emerald-50/30"
                            : "border-rose-200/80 bg-rose-50/30"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-xs sm:text-sm font-bold text-slate-900">
                            {idx + 1}. {q.question}
                          </p>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 whitespace-nowrap ${
                              isCorrect
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" />
                                Benar
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3" />
                                Salah
                              </>
                            )}
                          </span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                            <span className="font-semibold text-slate-400 block text-[10px] uppercase tracking-wider">
                              Jawaban Pasien
                            </span>
                            <span className="font-bold text-slate-800">
                              {patientAnswer}. {patientOption?.label || "-"}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200/70">
                            <span className="font-semibold text-slate-400 block text-[10px] uppercase tracking-wider">
                              Kunci Jawaban Peneliti
                            </span>
                            <span className="font-bold text-emerald-700">
                              {correctKey}. {correctOption?.label || "-"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab: QR Code */}
        {activeTab === "qr" && (
          <div className="p-5 sm:p-8 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 max-w-2xl mx-auto">
            <div className="p-5 rounded-2xl bg-sky-50/80 border border-sky-200 shadow-sm shrink-0">
              {qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={qrDataUrl} alt="QR Code Pasien" className="w-48 h-48 rounded-xl bg-white p-2" />
              )}
            </div>

            <div className="space-y-4 text-center sm:text-left min-w-0 w-full">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">QR Code Pasien</h3>
                <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                  Berikan QR Code ini kepada pasien untuk mengakses web edukasi dan pengingat SmileCare.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-500 space-y-1.5 text-left">
                <p className="font-bold text-slate-900 text-sm">{patient.user.name}</p>
                <p>No. RM: {patient.noRekamMedis}</p>
                <p className="font-mono text-[11px] text-slate-400 break-all">{qrUrl}</p>

                <div className="pt-2 mt-2 border-t border-slate-200/80 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Kredensial Login Manual Pasien
                  </p>
                  <p className="text-slate-700 break-all">
                    Email / No. HP:{" "}
                    <strong className="font-semibold text-slate-900">
                      {patient.user.email || patient.user.phone}
                    </strong>
                  </p>
                  {patient.accessPassword && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <KeyRound className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        Kata Sandi:{" "}
                        <strong className="font-mono text-slate-900">
                          {showAccessPw ? patient.accessPassword : "••••••••"}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAccessPw((prev) => !prev)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:text-blue-700 no-print"
                      >
                        {showAccessPw ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        {showAccessPw ? "Sembunyikan" : "Lihat"}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 no-print">
                <a
                  href={qrDataUrl}
                  download={`QR-${patient.noRekamMedis}-${patient.user.name}.png`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
                >
                  <Download className="w-4 h-4" />
                  Unduh QR Code
                </a>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
                >
                  <Printer className="w-4 h-4" />
                  Cetak
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab: History */}
        {activeTab === "history" && (
          <div className="p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900">Riwayat Akses Pasien</h3>
            {patient.activityLogs.length === 0 ? (
              <div className="py-8 text-center">
                <History className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500">Belum ada aktivitas tercatat.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {patient.activityLogs.map((log) => (
                  <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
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
      </div>

      {/* Modal Edit Visit */}
      {editingVisit && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={saveVisitEdit}
            className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Verifikasi Kunjungan ke-{editingVisit.kunjunganKe}
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Status Kehadiran
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:border-blue-500 outline-none"
              >
                <option value="TERJADWAL">Terjadwal</option>
                <option value="HADIR_TEPAT_WAKTU">Hadir Tepat Waktu</option>
                <option value="RESCHEDULE">Reschedule</option>
                <option value="HADIR_RESCHEDULE">Hadir Reschedule</option>
                <option value="NO_SHOW">No Show (Tidak Hadir)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Jadwal Kontrol
              </label>
              <input
                type="datetime-local"
                value={editSchedule}
                onChange={(e) => setEditSchedule(e.target.value)}
                className="w-full min-w-0 max-w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Tindakan / Fokus Perawatan
              </label>
              <input
                type="text"
                value={editFokus}
                onChange={(e) => setEditFokus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Catatan Klinis
              </label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingVisit(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50"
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
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddVisit}
            className="bg-white rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-extrabold text-slate-900">Tambah Jadwal Kunjungan</h3>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Tanggal &amp; Jam Kontrol
              </label>
              <input
                type="datetime-local"
                required
                value={newSchedule}
                onChange={(e) => setNewSchedule(e.target.value)}
                className="w-full min-w-0 max-w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Fokus Perawatan
              </label>
              <input
                type="text"
                required
                value={newFokus}
                onChange={(e) => setNewFokus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-blue-500 outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddVisit(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold hover:bg-slate-50"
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
