"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DOCTOR_GUIDE_STEPS, PATIENT_GUIDE_STEPS } from "@/lib/guide";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Stethoscope,
  UserRound,
  X,
} from "lucide-react";

const GUIDE_SESSION_KEY = "smilecare_guide_seen_v1";

interface PublicUserGuideModalProps {
  defaultRole?: "PATIENT" | "DOCTOR";
  autoOpenOnFirstVisit?: boolean;
  showTriggerButton?: boolean;
  triggerLabel?: string;
  triggerClassName?: string;
}

export function PublicUserGuideModal({
  defaultRole = "PATIENT",
  autoOpenOnFirstVisit = true,
  showTriggerButton = false,
  triggerLabel = "Panduan",
  triggerClassName,
}: PublicUserGuideModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"PATIENT" | "DOCTOR" | null>(null);
  const activeRole = selectedRole ?? defaultRole;

  useEffect(() => {
    if (!autoOpenOnFirstVisit) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    try {
      const seen = sessionStorage.getItem(GUIDE_SESSION_KEY);
      if (!seen) {
        timer = setTimeout(() => setOpen(true), 120);
      }
    } catch {
      timer = setTimeout(() => setOpen(true), 120);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [autoOpenOnFirstVisit]);

  function handleDismiss() {
    try {
      sessionStorage.setItem(GUIDE_SESSION_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setOpen(false);
  }

  const steps = activeRole === "DOCTOR" ? DOCTOR_GUIDE_STEPS : PATIENT_GUIDE_STEPS;

  return (
    <>
      {showTriggerButton && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={
            triggerClassName ||
            "inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-full bg-white/90 hover:bg-blue-50 border border-blue-200/80 text-xs sm:text-sm font-semibold text-blue-700 shadow-sm transition whitespace-nowrap shrink-0"
          }
        >
          <HelpCircle className="w-4 h-4 shrink-0" />
          <span>{triggerLabel}</span>
        </button>
      )}

      {open && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="smilecare-guide-title"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-sky-700 text-white p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
              <div className="space-y-1.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider text-sky-100">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  Panduan Penggunaan Website
                </span>
                <h2
                  id="smilecare-guide-title"
                  className="text-lg sm:text-2xl font-extrabold tracking-tight"
                >
                  Cara Menggunakan SmileCare PSA
                </h2>
                <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed">
                  Pelajari alur singkat di bawah ini sebelum masuk atau menggunakan layanan SmileCare.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Tutup panduan"
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Role Selector Tabs */}
            <div className="px-5 sm:px-6 pt-4 pb-2 bg-slate-50/70 border-b border-slate-200/80 shrink-0">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-200/70 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setSelectedRole("PATIENT")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                    activeRole === "PATIENT"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <UserRound className="w-4 h-4 shrink-0" />
                  Panduan Pasien
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRole("DOCTOR")}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                    activeRole === "DOCTOR"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Stethoscope className="w-4 h-4 shrink-0" />
                  Panduan Dokter
                </button>
              </div>
            </div>

            {/* Scrollable Steps */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-3">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-start gap-3.5"
                >
                  <span
                    className={`w-8 h-8 rounded-xl text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${
                      activeRole === "DOCTOR"
                        ? "bg-slate-900 text-white"
                        : "bg-blue-600 text-white"
                    }`}
                  >
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-slate-50/80 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 shrink-0">
              <Link
                href="/panduan"
                onClick={handleDismiss}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100 transition"
              >
                <BookOpen className="w-4 h-4 shrink-0 text-blue-600" />
                Halaman Panduan Lengkap
              </Link>
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-blue-600/20 transition"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Saya Mengerti &amp; Lanjutkan
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
