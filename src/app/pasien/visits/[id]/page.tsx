import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { VisitRescheduleForm } from "@/components/pasien/VisitRescheduleForm";
import { AlertTriangle, ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";
import { ToothMascot } from "@/components/SmileCareMascot";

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
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/pasien/visits"
          className="p-2.5 rounded-2xl bg-white border border-sky-100 text-blue-700 hover:bg-sky-50 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-blue-950">
            Detail Kunjungan Kontrol
          </h1>
          <p className="text-xs text-slate-500">
            Kontrol ke-{visit.kunjunganKe} dari {visit.treatment.jumlahKunjungan} kunjungan
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-sky-100 shadow-xs p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-blue-700">
                Kontrol {visit.kunjunganKe} • {visit.fokusPerawatan}
              </p>
              <p className="text-base sm:text-lg font-extrabold text-blue-950">
                {visit.jadwalKontrol.toLocaleString("id-ID", {
                  dateStyle: "full",
                  timeStyle: "short",
                })}
              </p>
            </div>
          </div>
          <ToothMascot className="w-12 h-12 shrink-0 hidden sm:block" />
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
          <p className="text-xs font-extrabold text-rose-700 flex items-center gap-1.5">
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
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              "Menjaga kebersihan gigi sebelum datang ke klinik",
              "Menghindari makanan keras atau lengket pada sisi gigi yang dirawat",
              "Datang 15 menit lebih awal sesuai jadwal kontrol",
              "Membawa kartu QR Code SmileCare / rekam medis jika ada",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs sm:text-sm">{item}</span>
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
