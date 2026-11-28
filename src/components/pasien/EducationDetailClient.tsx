"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, FileText, PlayCircle } from "lucide-react";

interface EducationProps {
  judul: string;
  kategori: string;
  jenisMedia: string;
  urlMedia: string | null;
  ringkasan: string;
  konten: string | null;
}

export function EducationDetailClient({ edu }: { edu: EducationProps }) {
  const [activeTab, setActiveTab] = useState<"materi" | "video" | "ringkasan">(
    edu.jenisMedia === "VIDEO" && edu.urlMedia ? "video" : "materi"
  );

  return (
    <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-6 space-y-5">
      {/* Tabs matching UI3.jpeg Step 7 */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-sky-50 rounded-2xl border border-sky-100">
        {[
          { id: "materi", label: "Materi", icon: BookOpen },
          { id: "video", label: "Video", icon: PlayCircle },
          { id: "ringkasan", label: "Ringkasan", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-blue-700"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "video" && (
        <div className="space-y-4">
          {edu.urlMedia ? (
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
              <iframe
                src={edu.urlMedia}
                title={edu.judul}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="p-8 rounded-2xl bg-sky-50 text-center text-xs text-slate-500">
              Video untuk topik ini belum tersedia. Silakan baca tab Materi.
            </div>
          )}
        </div>
      )}

      {activeTab === "materi" && (
        <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line leading-relaxed bg-sky-50/40 p-5 rounded-2xl border border-sky-100">
          {edu.konten || edu.ringkasan}
        </div>
      )}

      {activeTab === "ringkasan" && (
        <div className="p-5 rounded-2xl bg-sky-50 border border-sky-100 space-y-2">
          <p className="text-xs font-extrabold text-blue-900">Ringkasan Materi</p>
          <p className="text-sm text-slate-700 leading-relaxed">{edu.ringkasan}</p>
        </div>
      )}

      {/* Checklist matching UI3 Step 7 */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
        <p className="text-xs font-extrabold text-emerald-900">
          Setelah memahami materi ini, pastikan kamu:
        </p>
        <ul className="space-y-1.5 text-xs text-emerald-950">
          {[
            "Tidak mengunyah makanan keras/lengket pada sisi gigi yang dirawat",
            "Menjaga kebersihan gigi dengan menyikat gigi 2x sehari",
            "Mengikuti instruksi dokter dan datang kontrol sesuai jadwal",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
