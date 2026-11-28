import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BookOpen, ChevronRight, PlayCircle } from "lucide-react";

export default async function PasienEducationPage() {
  const educations = await prisma.education.findMany({
    orderBy: { id: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950">Menu Edukasi PSA</h1>
        <p className="text-sm text-slate-600">
          Pilih topik edukasi untuk memahami perawatan saluran akar dan menjaga kesehatan gigi.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {educations.map((edu) => (
          <Link
            key={edu.id}
            href={`/pasien/education/${edu.id}`}
            className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm hover:border-blue-300 transition flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-blue-600 flex items-center justify-center">
                {edu.jenisMedia === "VIDEO" ? (
                  <PlayCircle className="w-6 h-6" />
                ) : (
                  <BookOpen className="w-6 h-6" />
                )}
              </div>
              <span className="inline-block text-[11px] font-bold text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded-full">
                {edu.kategori}
              </span>
              <h2 className="font-extrabold text-blue-950">{edu.judul}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{edu.ringkasan}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600">
              Pelajari Materi <ChevronRight className="w-4 h-4" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
