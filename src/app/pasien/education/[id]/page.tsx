import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ArrowLeft } from "lucide-react";
import { EducationDetailClient } from "@/components/pasien/EducationDetailClient";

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
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/pasien/education"
          className="p-2.5 rounded-2xl bg-white border border-sky-100 text-blue-700 hover:bg-sky-50 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-xs font-bold text-sky-600">{edu.kategori}</span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-blue-950">{edu.judul}</h1>
        </div>
      </div>

      <EducationDetailClient edu={edu} />
    </div>
  );
}
