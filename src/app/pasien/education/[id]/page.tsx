import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ArrowLeft, BookOpen, ExternalLink, PlayCircle } from "lucide-react";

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

export default async function PasienEducationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const { id } = await params;
  const eduId = Number(id);
  if (Number.isNaN(eduId)) notFound();

  const edu = await prisma.education.findUnique({ where: { id: eduId } });
  if (!edu) notFound();

  await prisma.activityLog.create({
    data: {
      patientId: session.patientId,
      jenisAktivitas: "VIEW_EDUCATION",
      referenceId: edu.id,
    },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-start sm:items-center gap-3.5">
        <Link
          href="/pasien/education"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-100 px-2.5 py-0.5 rounded-full">
              {edu.kategori}
            </span>
            {edu.jenisMedia === "VIDEO" && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                Video Edukasi
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-blue-950 tracking-tight mt-1.5">
            {edu.judul}
          </h1>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-8 space-y-6">
        {edu.jenisMedia === "VIDEO" && edu.urlMedia && (
          <div className="space-y-3">
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900 shadow-sm">
              <iframe
                src={toEmbedUrl(edu.urlMedia)}
                title={edu.judul}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <p className="text-xs text-slate-500">
                Tonton langsung di atas atau buka di aplikasi YouTube.
              </p>
              <a
                href={toWatchUrl(edu.urlMedia)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Tonton di YouTube
              </a>
            </div>
          </div>
        )}

        <div className="p-5 rounded-2xl bg-sky-50/80 border border-sky-200/70 space-y-1.5">
          <p className="text-xs font-bold text-blue-800 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            Ringkasan Materi
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">{edu.ringkasan}</p>
        </div>

        <div className="text-sm sm:text-base text-slate-700 whitespace-pre-line leading-relaxed">
          {edu.konten || edu.ringkasan}
        </div>
      </div>
    </div>
  );
}
