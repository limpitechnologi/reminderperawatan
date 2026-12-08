"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { QuizOptionKey } from "@/lib/quiz";
import type { AdminQuizQuestionDTO } from "@/lib/quiz-store";
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  Edit3,
  Eye,
  FileQuestion,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

interface AdminQuizRow {
  treatmentId: number;
  patientId: number;
  patientName: string;
  patientPhone: string;
  noRekamMedis: string;
  diagnosisPulpa: string;
  nomorGigi: string;
  submission: {
    id: number;
    score: number;
    totalQuestions: number;
    submittedAt: string;
    answers: Record<string, string>;
  } | null;
}

const OPTION_KEYS_4: QuizOptionKey[] = ["A", "B", "C", "D"];
const OPTION_KEYS_2: QuizOptionKey[] = ["A", "B"];

export function AdminQuizClient({
  initialQuestions,
  rows,
}: {
  initialQuestions: AdminQuizQuestionDTO[];
  rows: AdminQuizRow[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"results" | "manage">("results");

  // Results tab filters & inspection modal
  const [statusFilter, setStatusFilter] = useState<"all" | "submitted" | "pending">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectRow, setInspectRow] = useState<AdminQuizRow | null>(null);

  // Question CRUD state
  const [questions, setQuestions] = useState<AdminQuizQuestionDTO[]>(initialQuestions);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AdminQuizQuestionDTO | null>(null);
  const [orderNumber, setOrderNumber] = useState(1);
  const [questionText, setQuestionText] = useState("");
  const [optionMode, setOptionMode] = useState<"4" | "2">("4");
  const [optionLabels, setOptionLabels] = useState<Record<QuizOptionKey, string>>({
    A: "",
    B: "",
    C: "",
    D: "",
  });
  const [correctOption, setCorrectOption] = useState<QuizOptionKey>("A");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");

  const submittedRows = useMemo(() => rows.filter((r) => r.submission !== null), [rows]);
  const pendingRows = useMemo(() => rows.filter((r) => r.submission === null), [rows]);

  const avgScore = useMemo(() => {
    if (submittedRows.length === 0) return "0";
    const sum = submittedRows.reduce((acc, r) => acc + (r.submission?.score || 0), 0);
    return (sum / submittedRows.length).toFixed(1);
  }, [submittedRows]);

  const avgPct = useMemo(() => {
    if (submittedRows.length === 0) return 0;
    const sumPct = submittedRows.reduce((acc, r) => {
      if (!r.submission || r.submission.totalQuestions === 0) return acc;
      return acc + (r.submission.score / r.submission.totalQuestions) * 100;
    }, 0);
    return Math.round(sumPct / submittedRows.length);
  }, [submittedRows]);

  const highestPct = useMemo(() => {
    if (submittedRows.length === 0) return 0;
    return Math.max(
      ...submittedRows.map((r) =>
        r.submission && r.submission.totalQuestions > 0
          ? Math.round((r.submission.score / r.submission.totalQuestions) * 100)
          : 0
      )
    );
  }, [submittedRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter === "submitted" && !r.submission) return false;
      if (statusFilter === "pending" && r.submission) return false;
      if (!q) return true;
      return (
        r.patientName.toLowerCase().includes(q) ||
        r.noRekamMedis.toLowerCase().includes(q) ||
        r.diagnosisPulpa.toLowerCase().includes(q)
      );
    });
  }, [rows, statusFilter, searchQuery]);

  const activeQuestionCount = useMemo(
    () => questions.filter((q) => q.isActive).length,
    [questions]
  );

  function openCreateModal() {
    const nextOrder =
      questions.length > 0 ? Math.max(...questions.map((q) => q.orderNumber)) + 1 : 1;
    setEditingQuestion(null);
    setOrderNumber(nextOrder);
    setQuestionText("");
    setOptionMode("4");
    setOptionLabels({ A: "", B: "", C: "", D: "" });
    setCorrectOption("A");
    setIsActive(true);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(q: AdminQuizQuestionDTO) {
    setEditingQuestion(q);
    setOrderNumber(q.orderNumber);
    setQuestionText(q.question);
    const isTwoOption = q.options.length <= 2;
    setOptionMode(isTwoOption ? "2" : "4");
    const nextLabels: Record<QuizOptionKey, string> = { A: "", B: "", C: "", D: "" };
    for (const opt of q.options) {
      nextLabels[opt.key] = opt.label;
    }
    setOptionLabels(nextLabels);
    setCorrectOption(q.correctOption);
    setIsActive(q.isActive);
    setFormError("");
    setModalOpen(true);
  }

  async function refreshQuestions() {
    const res = await fetch("/api/admin/quiz");
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions || []);
    }
    router.refresh();
  }

  async function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    const keys = optionMode === "2" ? OPTION_KEYS_2 : OPTION_KEYS_4;
    const builtOptions = keys.map((key) => ({
      key,
      label: optionLabels[key].trim(),
    }));

    if (!questionText.trim()) {
      setFormError("Teks pertanyaan wajib diisi.");
      return;
    }
    if (builtOptions.some((o) => !o.label)) {
      setFormError("Semua pilihan jawaban pada mode ini wajib diisi.");
      return;
    }
    if (!keys.includes(correctOption)) {
      setFormError("Kunci jawaban harus sesuai dengan pilihan yang tersedia.");
      return;
    }

    setSaving(true);
    try {
      const url = editingQuestion ? `/api/admin/quiz/${editingQuestion.id}` : "/api/admin/quiz";
      const method = editingQuestion ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber,
          question: questionText.trim(),
          options: builtOptions,
          correctOption,
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Gagal menyimpan soal kuis.");
        return;
      }

      setModalOpen(false);
      await refreshQuestions();
    } catch {
      setFormError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(q: AdminQuizQuestionDTO) {
    try {
      const res = await fetch(`/api/admin/quiz/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !q.isActive }),
      });
      if (res.ok) {
        await refreshQuestions();
      }
    } catch {
      // ignore cleanly
    }
  }

  async function handleDeleteQuestion(id: number) {
    if (!confirm("Hapus soal kuis ini permanen?")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/quiz/${id}`, { method: "DELETE" });
      if (res.ok) {
        await refreshQuestions();
      }
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Kuis &amp; Evaluasi Pemahaman PSA
          </h1>
          <p className="text-sm text-slate-500">
            Pantau hasil kuis akhir pasien beserta kunci jawaban peneliti, sekaligus kelola daftar soal kuis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/export?format=xlsx"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold hover:bg-slate-50 shadow-sm transition"
          >
            <Download className="w-4 h-4 shrink-0" />
            Export Hasil (.XLSX)
          </a>
          <button
            type="button"
            onClick={() => {
              setActiveTab("manage");
              openCreateModal();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-700 shadow-sm shadow-blue-600/20 transition"
          >
            <Plus className="w-4 h-4 shrink-0" />
            Tambah Soal Kuis
          </button>
        </div>
      </div>

      {/* Summary KPI Cards (2x2 mobile, 4x1 desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide">
              Sudah Mengisi Kuis
            </p>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 leading-none">
            {submittedRows.length}
          </p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide">
              Menunggu Pasien
            </p>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 leading-none">
            {pendingRows.length}
          </p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide">
              Rata-Rata Skor
            </p>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-blue-700 leading-none">
            {avgScore}{" "}
            <span className="text-xs sm:text-sm font-bold text-slate-400">({avgPct}%)</span>
          </p>
        </div>

        <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-bold text-slate-400 uppercase tracking-wide">
              Nilai Tertinggi
            </p>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <FileQuestion className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-none">
            {highestPct}%
          </p>
        </div>
      </div>

      {/* Main Tab Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-200 px-4 sm:px-6 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("results")}
            className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-bold border-b-2 -mb-px whitespace-nowrap shrink-0 transition ${
              activeTab === "results"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" />
            Hasil Kuis Pasien ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("manage")}
            className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-bold border-b-2 -mb-px whitespace-nowrap shrink-0 transition ${
              activeTab === "manage"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <FileQuestion className="w-4 h-4 shrink-0" />
            Kelola Soal &amp; Kunci ({activeQuestionCount} Aktif)
          </button>
        </div>

        {/* Tab 1: Patient Quiz Results */}
        {activeTab === "results" && (
          <div>
            <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
              <div className="relative flex-1 min-w-0 sm:max-w-xs">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama pasien atau No. RM..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: `Semua (${rows.length})` },
                  { key: "submitted", label: `Sudah Isi (${submittedRows.length})` },
                  { key: "pending", label: `Belum Isi (${pendingRows.length})` },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setStatusFilter(f.key as typeof statusFilter)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      statusFilter === f.key
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRows.length === 0 ? (
              <div className="p-10 text-center text-slate-500 text-sm">
                Belum ada data pasien dengan status perawatan selesai pada filter ini.
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {filteredRows.map((row) => {
                    const pct = row.submission
                      ? Math.round((row.submission.score / row.submission.totalQuestions) * 100)
                      : 0;
                    return (
                      <div key={row.treatmentId} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">
                              {row.patientName}
                            </p>
                            <p className="text-xs text-slate-500">
                              <span className="font-mono">{row.noRekamMedis}</span> •{" "}
                              {row.diagnosisPulpa} (Gigi {row.nomorGigi})
                            </p>
                          </div>
                          {row.submission ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold whitespace-nowrap shrink-0">
                              Skor {row.submission.score}/{row.submission.totalQuestions} ({pct}%)
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-[11px] font-bold whitespace-nowrap shrink-0">
                              Belum Isi
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {row.submission && (
                            <button
                              type="button"
                              onClick={() => setInspectRow(row)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Lihat Jawaban
                            </button>
                          )}
                          <Link
                            href={`/admin/patients/${row.patientId}`}
                            className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition"
                          >
                            Detail Pasien
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50/90 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                      <tr>
                        <th className="px-5 py-3.5">Pasien</th>
                        <th className="px-5 py-3.5">No. RM</th>
                        <th className="px-5 py-3.5">Kasus PSA</th>
                        <th className="px-5 py-3.5">Status &amp; Skor</th>
                        <th className="px-5 py-3.5">Waktu Kirim</th>
                        <th className="px-5 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRows.map((row) => {
                        const pct = row.submission
                          ? Math.round(
                              (row.submission.score / row.submission.totalQuestions) * 100
                            )
                          : 0;
                        return (
                          <tr key={row.treatmentId} className="hover:bg-slate-50/70 transition">
                            <td className="px-5 py-4">
                              <p className="font-bold text-slate-900">{row.patientName}</p>
                              <p className="text-xs text-slate-500">{row.patientPhone}</p>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-mono text-xs font-semibold text-slate-700">
                                {row.noRekamMedis}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-slate-700">
                              <p className="font-semibold">{row.diagnosisPulpa}</p>
                              <p className="text-xs text-slate-500">Gigi {row.nomorGigi}</p>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              {row.submission ? (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  {row.submission.score}/{row.submission.totalQuestions} ({pct}%)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold">
                                  <Clock className="w-3.5 h-3.5" />
                                  Belum Mengisi
                                </span>
                              )}
                            </td>
                            <td className="px-5 py-4 text-xs text-slate-500 whitespace-nowrap">
                              {row.submission
                                ? new Date(row.submission.submittedAt).toLocaleString("id-ID", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                  })
                                : "-"}
                            </td>
                            <td className="px-5 py-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-2">
                                {row.submission && (
                                  <button
                                    type="button"
                                    onClick={() => setInspectRow(row)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    Lihat Jawaban
                                  </button>
                                )}
                                <Link
                                  href={`/admin/patients/${row.patientId}`}
                                  className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
                                >
                                  Detail
                                </Link>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Manage Quiz Questions & Answer Keys */}
        {activeTab === "manage" && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Daftar Soal &amp; Kunci Jawaban</h2>
                <p className="text-xs text-slate-500">
                  Perubahan pada soal aktif akan otomatis tampil di portal kuis pasien.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Soal
              </button>
            </div>

            {questions.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Belum ada soal kuis. Klik Tambah Soal untuk membuat pertanyaan baru.
              </p>
            ) : (
              <div className="space-y-3">
                {questions.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 transition ${
                      q.isActive
                        ? "border-slate-200/80 bg-white"
                        : "border-slate-200/60 bg-slate-50/70 opacity-75"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span className="w-8 h-8 rounded-xl bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                          {q.orderNumber}
                        </span>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                q.isActive
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {q.isActive ? "Aktif" : "Nonaktif"}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold">
                              Kunci: {q.correctOption}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-slate-900 leading-snug">
                            {q.question}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(q)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-[11px] font-bold text-slate-600 hover:bg-slate-100 transition"
                        >
                          {q.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(q)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-[11px] font-bold hover:bg-blue-100 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === q.id}
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-[11px] font-bold hover:bg-rose-100 disabled:opacity-50 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2 sm:pl-11">
                      {q.options.map((opt) => {
                        const isKey = opt.key === q.correctOption;
                        return (
                          <div
                            key={opt.key}
                            className={`px-3 py-2 rounded-xl border text-xs flex items-start gap-2 ${
                              isKey
                                ? "border-emerald-300 bg-emerald-50/70 text-emerald-900 font-semibold"
                                : "border-slate-100 bg-slate-50/70 text-slate-600"
                            }`}
                          >
                            <span
                              className={`w-5 h-5 rounded-md text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                                isKey
                                  ? "bg-emerald-600 text-white"
                                  : "bg-white border border-slate-200 text-slate-600"
                              }`}
                            >
                              {opt.key}
                            </span>
                            <span className="leading-snug">{opt.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Inspect Patient Answers */}
      {inspectRow && inspectRow.submission && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Hasil Kuis: {inspectRow.patientName}
                </h3>
                <p className="text-xs text-slate-500">
                  No. RM: {inspectRow.noRekamMedis} • Skor{" "}
                  <strong className="text-emerald-700">
                    {inspectRow.submission.score}/{inspectRow.submission.totalQuestions}
                  </strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectRow(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => {
                const ansMap = inspectRow.submission!.answers;
                const patientAnswer =
                  ansMap[String(q.id)] ?? ansMap[String(q.orderNumber)] ?? "-";
                const isCorrect = patientAnswer === q.correctOption;
                const patientOption = q.options.find((o) => o.key === patientAnswer);
                const correctOption = q.options.find((o) => o.key === q.correctOption);

                return (
                  <div
                    key={q.id}
                    className={`p-3.5 rounded-2xl border space-y-2 ${
                      isCorrect
                        ? "border-emerald-200 bg-emerald-50/30"
                        : "border-rose-200 bg-rose-50/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {idx + 1}. {q.question}
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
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
                      <div className="p-2 rounded-xl bg-white border border-slate-200/70">
                        <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                          Jawaban Pasien
                        </span>
                        <span className="font-bold text-slate-800">
                          {patientAnswer}. {patientOption?.label || "-"}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white border border-slate-200/70">
                        <span className="text-[10px] font-semibold uppercase text-slate-400 block">
                          Kunci Jawaban
                        </span>
                        <span className="font-bold text-emerald-700">
                          {q.correctOption}. {correctOption?.label || "-"}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create / Edit Question */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveQuestion}
            className="bg-white rounded-3xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                {editingQuestion ? "Edit Soal Kuis" : "Tambah Soal Kuis Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Nomor Urut
                </label>
                <input
                  type="number"
                  min={1}
                  max={999}
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(Number(e.target.value) || 1)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Jumlah Pilihan
                </label>
                <select
                  value={optionMode}
                  onChange={(e) => {
                    const nextMode = e.target.value as "4" | "2";
                    setOptionMode(nextMode);
                    if (nextMode === "2" && !OPTION_KEYS_2.includes(correctOption)) {
                      setCorrectOption("A");
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-blue-500"
                >
                  <option value="4">4 Pilihan (A – D)</option>
                  <option value="2">2 Pilihan (A / B - Benar / Salah)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                Pertanyaan *
              </label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Tuliskan pertanyaan kuis di sini..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">
                Pilihan Jawaban *
              </label>
              {(optionMode === "2" ? OPTION_KEYS_2 : OPTION_KEYS_4).map((key) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="w-8 h-10 rounded-xl bg-slate-100 text-slate-700 text-xs font-extrabold flex items-center justify-center shrink-0">
                    {key}
                  </span>
                  <input
                    type="text"
                    required
                    value={optionLabels[key]}
                    onChange={(e) =>
                      setOptionLabels((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={
                      optionMode === "2"
                        ? key === "A"
                          ? "Benar"
                          : "Salah"
                        : `Isi pilihan ${key}`
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Kunci Jawaban *
                </label>
                <select
                  value={correctOption}
                  onChange={(e) => setCorrectOption(e.target.value as QuizOptionKey)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50/40 text-sm font-bold text-emerald-800 outline-none focus:border-emerald-500"
                >
                  {(optionMode === "2" ? OPTION_KEYS_2 : OPTION_KEYS_4).map((key) => (
                    <option key={key} value={key}>
                      Kunci: {key}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-semibold text-slate-700">
                  Aktifkan soal di kuis pasien
                </span>
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingQuestion ? "Simpan Perubahan" : "Simpan Soal Baru"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
