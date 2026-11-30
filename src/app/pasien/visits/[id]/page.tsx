import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { VisitRescheduleForm } from "@/components/pasien/VisitRescheduleForm";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Stethoscope,
} from "lucide-react";

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  HADIR_TEPAT_WAKTU: { label: "Hadir Tepat Waktu", cls: "bg-emerald-100 text-emerald-700" },
  HADIR_RESCHEDULE: { label: "Hadir (Reschedule)", cls: "bg-teal-100 text-teal-700" },
  RESCHEDULE: { label: "Reschedule", cls: "bg-amber-100 text-amber-700" },
  NO_SHOW: { label: "Tidak Hadir", cls: "bg-rose-100 text-rose-700" },
  TERJADWAL: { label: "Terjadwal", cls: "bg-blue-100 text-blue-700" },
};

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
    include: {
      treatment: {
        include: {
          doctor: { select: { name: true, klinik: true, jamPraktik: true } },
        },
      },
    },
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
  const st = STATUS_BADGE[visit.statusKehadiran] || {
    label: visit.statusKehadiran,
    cls: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="w-full space-y-6">
      <div className="flex items-start sm:items-center gap-3.5">
        <Link
          href="/pasien/visits"
          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-white border border-blue-100 text-blue-700 hover:bg-blue-50 shadow-sm shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-950 tracking-tight">
            Detail Kunjungan Kontrol
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Kontrol ke-{visit.kunjunganKe} dari {visit.treatment.jumlahKunjungan} kunjungan
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Column (7 cols) */}
        <div className="xl:col-span-7 min-w-0 bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-blue-50/80 border border-blue-100">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                  Kontrol {visit.kunjunganKe} • {visit.fokusPerawatan}
                </p>
                <p className="text-base sm:text-xl font-extrabold text-blue-950 mt-0.5">
                  {visit.jadwalKontrol.toLocaleString("id-ID", {
                    dateStyle: "full",
                    timeStyle: "short",
                  })}
                </p>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap shrink-0 ${st.cls}`}>
              {st.label}
            </span>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-blue-950 uppercase tracking-wider">
              Persiapan Sebelum Datang
            </h2>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {[
                "Menjaga kebersihan gigi sebelum datang ke klinik",
                "Menghindari makanan keras atau lengket pada sisi gigi yang dirawat",
                "Datang 15 menit lebih awal sesuai jadwal kontrol",
                "Membawa kartu QR Code SmileCare / rekam medis jika ada",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-100"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {visit.catatanKlinis && (
            <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200/70 text-xs space-y-1.5">
              <p className="font-bold text-blue-950 flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-blue-600" />
                Catatan Klinis Dokter
              </p>
              <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                {visit.catatanKlinis}
              </p>
            </div>
          )}

          {canReschedule && <VisitRescheduleForm visitId={visit.id} />}
        </div>

        {/* Right Info Column (5 cols) */}
        <div className="xl:col-span-5 min-w-0 space-y-6">
          <div className="bg-rose-50/80 rounded-3xl border border-rose-200/80 p-5 sm:p-6 space-y-2.5">
            <p className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Penting! Baca Sebelum Datang
            </p>
            <p className="text-sm text-rose-950 leading-relaxed">
              Setiap kunjungan kontrol memiliki peran penting dalam keberhasilan Perawatan Saluran
              Akar (PSA). Pastikan Anda memahami instruksi dokter dan hadir tepat waktu agar
              perawatan berjalan optimal.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5 border-b border-blue-50 pb-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-blue-950">Informasi Perawatan</h3>
                <p className="text-xs text-slate-500">Ringkasan rencana terapi PSA Anda</p>
              </div>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">Dokter Sp.KG</dt>
                <dd className="text-slate-900 font-bold text-right min-w-0 break-words">{visit.treatment.doctor.name}</dd>
              </div>
              {visit.treatment.doctor.klinik && (
                <div className="flex justify-between gap-3 py-1 border-b border-slate-50">
                  <dt className="text-slate-400 font-semibold shrink-0">Klinik</dt>
                  <dd className="text-slate-800 font-semibold text-right min-w-0 break-words">
                    {visit.treatment.doctor.klinik}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">Nomor Gigi</dt>
                <dd className="text-slate-900 font-bold text-right min-w-0">Gigi {visit.treatment.nomorGigi}</dd>
              </div>
              <div className="flex justify-between gap-3 py-1 border-b border-slate-50">
                <dt className="text-slate-400 font-semibold shrink-0">Diagnosis Pulpa</dt>
                <dd className="text-slate-900 font-bold text-right min-w-0 break-words">
                  {visit.treatment.diagnosisPulpa}
                </dd>
              </div>
              <div className="flex justify-between gap-3 pt-1">
                <dt className="text-slate-400 font-semibold shrink-0">Diagnosis Apikal</dt>
                <dd className="text-slate-800 font-semibold text-right min-w-0 break-words">
                  {visit.treatment.diagnosisApikal}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
