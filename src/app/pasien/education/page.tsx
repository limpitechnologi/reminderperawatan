import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  BookOpen,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  PlayCircle,
  Sparkles,
} from "lucide-react";

function extractYouTubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace(/^\//, "") || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.replace("/embed/", "").split("/")[0] || null;
      }
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

function toEmbedUrl(url: string): string {
  const vid = extractYouTubeId(url);
  return vid ? `https://www.youtube.com/embed/${vid}?rel=0` : url;
}

function toWatchUrl(url: string): string {
  const vid = extractYouTubeId(url);
  return vid ? `https://www.youtube.com/watch?v=${vid}` : url;
}

function estimateReadMinutes(text: string | null | undefined, fallback: string): number {
  const words = (text || fallback).trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 160));
}

export default async function PasienEducationPage() {
  const educations = await prisma.education.findMany({
    orderBy: { id: "asc" },
  });

  const featuredVideo = educations.find((e) => e.jenisMedia === "VIDEO" && e.urlMedia);
  const textArticles = educations.filter((e) => e.id !== featuredVideo?.id);

  return (
    <div className="w-full space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            Edukasi Perawatan Gigi (PSA)
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Video edukasi dan panduan klinis untuk membantu keberhasilan perawatan saluran akar Anda.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-blue-100 text-xs font-bold text-blue-800 shadow-sm">
          <BookOpen className="w-4 h-4 text-blue-600" />
          {educations.length} Materi Edukasi
        </span>
      </div>

      {educations.length === 0 ? (
        <div className="bg-white rounded-3xl border border-blue-100 p-12 text-center text-slate-500 shadow-sm">
          <BookOpen className="w-10 h-10 text-blue-200 mx-auto mb-3" />
          <p className="font-semibold text-slate-700">Belum ada materi edukasi tersedia.</p>
        </div>
      ) : (
        <>
          {/* Featured Single Video Showcase */}
          {featuredVideo && featuredVideo.urlMedia && (
            <section className="bg-white rounded-3xl border border-blue-100 shadow-sm overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Video Player */}
                <div className="lg:col-span-7 min-w-0 bg-slate-950 flex items-center">
                  <div className="w-full aspect-video">
                    <iframe
                      src={toEmbedUrl(featuredVideo.urlMedia)}
                      title={featuredVideo.judul}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                </div>

                {/* Video Details & Actions */}
                <div className="lg:col-span-5 min-w-0 p-5 sm:p-8 flex flex-col justify-between gap-6 bg-gradient-to-br from-white via-white to-sky-50/60">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        Video Utama
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 px-3 py-1 rounded-full">
                        <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                        {featuredVideo.kategori}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-extrabold text-blue-950 leading-snug">
                      {featuredVideo.judul}
                    </h2>

                    <p className="text-sm text-slate-600 leading-relaxed">
                      {featuredVideo.ringkasan}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <Link
                      href={`/pasien/education/${featuredVideo.id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold text-center shadow-sm shadow-blue-600/20 transition"
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      Buka Materi &amp; Penjelasan Lengkap
                    </Link>

                    <a
                      href={toWatchUrl(featuredVideo.urlMedia)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-700 text-xs font-bold transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Tonton Langsung di YouTube
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Text Articles Section */}
          {textArticles.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-blue-950">
                    Artikel &amp; Panduan Klinis
                  </h2>
                  <p className="text-xs text-slate-500">
                    Bacaan singkat persiapan kontrol dan perawatan gigi sehari-hari
                  </p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                {textArticles.map((edu) => {
                  const mins = estimateReadMinutes(edu.konten, edu.ringkasan);
                  return (
                    <Link
                      key={edu.id}
                      href={`/pasien/education/${edu.id}`}
                      className="group bg-white rounded-3xl border border-blue-100 p-6 shadow-sm hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-100 text-blue-600 flex items-center justify-center">
                            <FileText className="w-5 h-5" />
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                            <Clock className="w-3.5 h-3.5" />
                            {mins} mnt baca
                          </span>
                        </div>

                        <div>
                          <span className="inline-block text-[11px] font-bold text-sky-700 bg-sky-50 border border-sky-100 px-2.5 py-0.5 rounded-full mb-2">
                            {edu.kategori}
                          </span>
                          <h3 className="font-extrabold text-blue-950 text-base sm:text-lg group-hover:text-blue-600 transition">
                            {edu.judul}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1.5 line-clamp-3">
                            {edu.ringkasan}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 pt-2 border-t border-slate-100">
                        Baca Panduan Lengkap
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
