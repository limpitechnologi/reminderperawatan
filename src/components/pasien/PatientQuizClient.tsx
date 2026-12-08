"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  QUIZ_INSTRUCTION,
  QUIZ_SUBTITLE,
  QUIZ_TITLE,
  type QuizOptionKey,
} from "@/lib/quiz";
import type { PublicQuizQuestionDTO } from "@/lib/quiz-store";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";

interface ExistingSubmission {
  id: number;
  score: number;
  totalQuestions: number;
  submittedAt: string;
  answers: Record<string, string>;
}

interface PatientQuizClientProps {
  questions: PublicQuizQuestionDTO[];
  treatmentInfo: {
    diagnosisPulpa: string;
    nomorGigi: string;
    doctorName: string;
  };
  existingSubmission: ExistingSubmission | null;
}

export function PatientQuizClient({
  questions,
  treatmentInfo,
  existingSubmission,
}: PatientQuizClientProps) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<number, QuizOptionKey>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submission, setSubmission] = useState<ExistingSubmission | null>(existingSubmission);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
    };
  }, []);

  const totalCount = questions.length;
  const activeQuestion = questions[currentIndex] || questions[0];
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const progressPct = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  function clearPendingAdvance() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }

  function goToQuestion(idx: number) {
    clearPendingAdvance();
    setError("");
    setCurrentIndex(Math.max(0, Math.min(totalCount - 1, idx)));
  }

  function selectOption(questionId: number, key: QuizOptionKey) {
    clearPendingAdvance();
    setError("");
    setAnswers((prev) => ({ ...prev, [questionId]: key }));

    if (currentIndex < totalCount - 1) {
      advanceTimerRef.current = setTimeout(() => {
        setCurrentIndex((prev) => (prev < totalCount - 1 ? prev + 1 : prev));
      }, 280);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    clearPendingAdvance();
    setError("");

    const missingIndex = questions.findIndex((q) => !answers[q.id]);
    if (missingIndex !== -1) {
      setCurrentIndex(missingIndex);
      setError(`Pertanyaan nomor ${missingIndex + 1} belum dijawab. Silakan pilih jawaban terlebih dahulu.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, string> = {};
      for (const q of questions) {
        payload[String(q.id)] = answers[q.id];
      }

      const res = await fetch("/api/pasien/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: payload }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengirim jawaban kuis.");
        return;
      }

      setSubmission(data.submission);
      router.refresh();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Terjadi kesalahan jaringan saat mengirim jawaban kuis.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submission) {
    const scorePct =
      submission.totalQuestions > 0
        ? Math.round((submission.score / submission.totalQuestions) * 100)
        : 0;
    return (
      <div className="w-full space-y-6">
        <div className="flex items-start sm:items-center gap-3.5">
          <Link
            href="/pasien/dashboard"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
              {QUIZ_TITLE}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{QUIZ_SUBTITLE}</p>
          </div>
        </div>

        {/* Completion Hero Card */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-sky-700 p-6 sm:p-8 text-white shadow-lg shadow-emerald-950/10">
          <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/15 blur-2xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-50 ring-1 ring-white/20">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Evaluasi Akhir Perawatan Selesai
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Terima Kasih Telah Mengisi Kuis!
              </h2>
              <p className="text-sm text-emerald-50/90 leading-relaxed">
                Jawaban Anda untuk perawatan{" "}
                <strong className="text-white">
                  {treatmentInfo.diagnosisPulpa} (Gigi {treatmentInfo.nomorGigi})
                </strong>{" "}
                telah terekam untuk dokter penanggung jawab ({treatmentInfo.doctorName}).
              </p>
              <p className="text-xs text-emerald-100/90">
                Dikirim pada:{" "}
                {new Date(submission.submittedAt).toLocaleString("id-ID", {
                  dateStyle: "long",
                  timeStyle: "short",
                })}
              </p>
            </div>

            <div className="bg-white/15 border border-white/25 backdrop-blur rounded-2xl p-5 text-center w-full sm:w-auto sm:min-w-[200px] shrink-0">
              <div className="w-11 h-11 rounded-xl bg-white/20 text-white flex items-center justify-center mx-auto mb-2">
                <Award className="w-6 h-6" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-100">
                Skor Pemahaman
              </p>
              <p className="text-3xl font-extrabold text-white mt-1">
                {submission.score} / {submission.totalQuestions}
              </p>
              <p className="text-xs font-semibold text-emerald-100 mt-1">Nilai {scorePct}%</p>
            </div>
          </div>
        </section>

        {/* Patient Submitted Answers Summary (No Answer Key Shown) */}
        <section className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-50 pb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-blue-950">
                  Ringkasan Jawaban Anda
                </h3>
                <p className="text-xs text-slate-500">
                  Data jawaban telah tersimpan secara aman di sistem klinik SmileCare.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => {
              const selectedKey =
                submission.answers[String(q.id)] ?? submission.answers[String(q.orderNumber)];
              const selectedOption = q.options.find((o) => o.key === selectedKey);
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-1.5"
                >
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    {idx + 1}. {q.question}
                  </p>
                  <p className="text-xs text-blue-800 font-semibold">
                    Pilihan Anda:{" "}
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-bold mr-1">
                      {selectedKey || "-"}
                    </span>
                    {selectedOption?.label || ""}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-blue-50">
            <Link
              href="/pasien/education"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-blue-700 text-xs sm:text-sm font-bold transition"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              Baca Materi Edukasi
            </Link>
            <Link
              href="/pasien/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!activeQuestion) {
    return (
      <div className="bg-white rounded-3xl border border-blue-100 p-8 text-center text-sm text-slate-500">
        Belum ada soal kuis aktif tersedia.
      </div>
    );
  }

  const activeSelected = answers[activeQuestion.id];
  const isFirstQuestion = currentIndex === 0;
  const isLastQuestion = currentIndex === totalCount - 1;
  const firstUnansweredIndex = questions.findIndex((q) => !answers[q.id]);

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-5">
      <div className="flex items-start sm:items-center gap-3.5">
        <Link
          href="/pasien/dashboard"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            {QUIZ_TITLE}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{QUIZ_SUBTITLE}</p>
        </div>
      </div>

      {/* Hero Info & Progress */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-sky-800 p-5 sm:p-6 text-white shadow-lg shadow-blue-950/10 space-y-4">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-200 ring-1 ring-white/15">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {treatmentInfo.diagnosisPulpa} • Gigi {treatmentInfo.nomorGigi}
            </span>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed pt-1">
              {QUIZ_INSTRUCTION}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 px-4 py-2.5 text-left sm:text-right shrink-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
              Terjawab
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
              {answeredCount} / {totalCount} Soal
            </p>
          </div>
        </div>

        <div className="relative h-2 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-300 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* Numbered Question Navigator */}
      <section className="bg-white rounded-3xl border border-blue-100 shadow-sm p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs sm:text-sm font-extrabold text-blue-950">
            Pilih Nomor Soal ({totalCount} Pertanyaan)
          </p>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              Sedang dibuka
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              Sudah diisi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-200" />
              Belum diisi
            </span>
          </div>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = Boolean(answers[q.id]);

            let btnStyle =
              "border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50/60";
            if (isCurrent && isAnswered) {
              btnStyle =
                "border-emerald-600 bg-emerald-600 text-white ring-2 ring-blue-600 ring-offset-2";
            } else if (isCurrent) {
              btnStyle =
                "border-blue-600 bg-blue-600 text-white ring-2 ring-blue-200 ring-offset-1 shadow-sm";
            } else if (isAnswered) {
              btnStyle =
                "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToQuestion(idx)}
                aria-label={`Pilih soal nomor ${idx + 1}`}
                aria-current={isCurrent ? "step" : undefined}
                className={`relative h-10 sm:h-11 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center transition ${btnStyle}`}
              >
                <span>{idx + 1}</span>
                {isAnswered && !isCurrent && (
                  <Check className="w-3 h-3 absolute top-1 right-1 text-emerald-600" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Single Active Question Card */}
      <section className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-50 pb-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-extrabold">
            Soal {currentIndex + 1} dari {totalCount}
          </span>
          {activeSelected ? (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Jawaban {activeSelected} dipilih
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-400">
              Pilih satu jawaban di bawah ini
            </span>
          )}
        </div>

        <h2 className="text-base sm:text-lg font-extrabold text-blue-950 leading-snug">
          {currentIndex + 1}. {activeQuestion.question}
        </h2>

        <div className="grid grid-cols-1 gap-2.5">
          {activeQuestion.options.map((opt) => {
            const isChecked = activeSelected === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => selectOption(activeQuestion.id, opt.key)}
                aria-pressed={isChecked}
                className={`w-full text-left flex items-start gap-3 p-3.5 sm:p-4 rounded-2xl border transition min-h-[52px] ${
                  isChecked
                    ? "border-blue-600 bg-blue-50/85 ring-2 ring-blue-500/15"
                    : "border-slate-200 bg-slate-50/40 hover:bg-blue-50/40 hover:border-blue-200"
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 ${
                    isChecked
                      ? "bg-blue-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {opt.key}
                </span>
                <span
                  className={`text-xs sm:text-sm leading-relaxed pt-1 ${
                    isChecked ? "font-bold text-blue-950" : "font-medium text-slate-700"
                  }`}
                >
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Step Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-blue-50">
          <button
            type="button"
            disabled={isFirstQuestion}
            onClick={() => goToQuestion(currentIndex - 1)}
            className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Sebelumnya
          </button>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {answeredCount === totalCount && !isLastQuestion && (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 shrink-0" />
                )}
                Kirim Jawaban
              </button>
            )}
            {!isLastQuestion ? (
              <button
                type="button"
                onClick={() => goToQuestion(currentIndex + 1)}
                className="inline-flex items-center justify-center gap-1.5 px-5 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold transition"
              >
                Berikutnya
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : firstUnansweredIndex !== -1 && answeredCount < totalCount ? (
              <button
                type="button"
                onClick={() => goToQuestion(firstUnansweredIndex)}
                className="inline-flex items-center justify-center gap-1.5 px-5 h-11 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-bold transition"
              >
                Isi Soal No. {firstUnansweredIndex + 1}
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 disabled:opacity-60 transition"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 shrink-0" />
                )}
                Kirim Jawaban Kuis
              </button>
            )}
          </div>
        </div>
      </section>
    </form>
  );
}
