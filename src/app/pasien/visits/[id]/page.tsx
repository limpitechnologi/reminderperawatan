import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { VisitRescheduleForm } from "@/components/pasien/VisitRescheduleForm";
import { AlertTriangle, ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";

export default async function PasienVisitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const { id } = await params;
  const visitId = Number(id);
  if (Number.isNaN(visitId)) notFound();

  const visit = await prisma.visit.findUnique({
    where: { id: visitId },
    include: { treatment: true },
  });

  if (!visit || visit.treatment.patientId !== session.patientId) notFound();

  await prisma.activityLog.create({
    data: {
      patientId: session.patientId,
      jenisAktivitas: "VIEW_SCHEDULE",
      referenceId: visit.id,
    },
  });

  const canReschedule =
    visit.statusKehadiran === "TERJADWAL" || visit.statusKehadiran === "RESCHEDULE";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/pasien/visits"
          className="p-2 rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-blue-950">Detail Kunjungan Kontrol</h1>
          <p className="text-xs text-slate-500">
            Kontrol ke-{visit.kunjunganKe} dari {visit.treatment.jumlahKunjungan} kunjungan
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-5">
        <div className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-blue-50 border border-blue-100">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-blue-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-blue-700">
                Kontrol {visit.kunjunganKe} • {visit.fokusPerawatan}
              </p>
              <p className="text-lg font-extrabold text-blue-950">
                {visit.jadwalKontrol.toLocaleString("id-ID", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
          <p className="text-xs font-bold text-rose-700 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Penting! Baca sebelum datang
          </p>
          <p className="text-xs text-rose-900 leading-relaxed">
            Setiap kunjungan kontrol memiliki peran penting dalam keberhasilan Perawatan Saluran
            Akar (PSA). Pastikan kamu memahami instruksi sebelum datang agar perawatan berjalan
            optimal.
          </p>
        </div>

        <div className="space-y-2.5">
          <h2 className="text-sm font-extrabold text-blue-950">Hal yang Perlu Diperhatikan:</h2>
          <ul className="space-y-2 text-sm text-slate-700">
            {[
              "Menjaga kebersihan gigi sebelum datang ke klinik",
              "Menghindari makanan keras atau lengket pada sisi gigi yang dirawat",
              "Datang 15 menit lebih awal sesuai jadwal kontrol",
              "Membawa kartu QR Code SmileCare / rekam medis jika ada",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {visit.catatanKlinis && (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
            <p className="font-bold text-slate-700">Catatan Dokter:</p>
            <p className="text-slate-600 whitespace-pre-line">{visit.catatanKlinis}</p>
          </div>
        )}

        {canReschedule && <VisitRescheduleForm visitId={visit.id} />}
      </div>
    </div>
  );
}
