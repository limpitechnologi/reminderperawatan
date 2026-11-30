"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, PenLine } from "lucide-react";
import type { DiagnosisOption } from "@/lib/diagnoses";

export function DiagnosisCombobox({
  label,
  required,
  value,
  options,
  placeholder,
  onChange,
  onSelectOption,
}: {
  label: string;
  required?: boolean;
  value: string;
  options: DiagnosisOption[];
  placeholder: string;
  onChange: (val: string) => void;
  onSelectOption?: (opt: DiagnosisOption) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider min-w-0">
          {label} {required && "*"}
        </label>
        <button
          type="button"
          onClick={() => {
            onChange("");
            setOpen(false);
            inputRef.current?.focus();
          }}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 shrink-0 whitespace-nowrap transition"
        >
          <PenLine className="w-3 h-3 shrink-0" />
          Ketik manual
        </button>
      </div>

      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          required={required}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none text-sm transition"
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={`Tampilkan pilihan ${label}`}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
        >
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>

      {open && (
        <div className="absolute z-30 mt-1.5 w-full bg-white rounded-xl border border-slate-200 shadow-xl py-1.5 max-h-60 overflow-y-auto">
          {options.map((opt) => {
            const selected = value === opt.label;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChange(opt.label);
                  onSelectOption?.(opt);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 transition ${
                  selected
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                  {opt.kodeIcd}
                </span>
              </button>
            );
          })}
          <div className="border-t border-slate-100 mt-1 pt-1">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
                inputRef.current?.focus();
              }}
              className="w-full px-3.5 py-2 text-left text-xs font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5"
            >
              <PenLine className="w-3.5 h-3.5" />
              Lainnya (ketik diagnosis sendiri)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
