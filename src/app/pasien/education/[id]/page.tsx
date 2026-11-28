import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ArrowLeft, BookOpen } from "lucide-react";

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
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/pasien/education"
          className="p-2 rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs font-bold text-sky-600">{edu.kategori}</span>
          <h1 className="text-2xl font-extrabold text-blue-950">{edu.judul}</h1>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-5">
        {edu.jenisMedia === "VIDEO" && edu.urlMedia && (
          <div className="aspect-video rounded-2xl overflow-hidden bg-slate-900">
            <iframe
              src={edu.urlMedia}
              title={edu.judul}
              className="w-full h-full"
              allowFullScreen
            />
          </div>
        )}

        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-100 space-y-1">
          <p className="text-xs font-bold text-blue-800 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" />
            Ringkasan Materi
          </p>
          <p className="text-sm text-slate-700">{edu.ringkasan}</p>
        </div>

        <div className="prose prose-sm max-w-none text-slate-700 whitespace-pre-line leading-relaxed">
          {edu.konten || edu.ringkasan}
        </div>
      </div>
    </div>
  );
}
