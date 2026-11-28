import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { UserRound } from "lucide-react";

export default async function PasienProfilePage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const patient = await prisma.patient.findUnique({
    where: { id: session.patientId },
    include: { user: true },
  });

  if (!patient) redirect("/login?role=patient");

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950">Profil Pasien</h1>
        <p className="text-sm text-slate-600">Informasi identitas pasien SmileCare.</p>
      </div>

      <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-4 border-b border-blue-50 pb-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
            <UserRound className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-blue-950">{patient.user.name}</h2>
            <p className="text-xs text-sky-600 font-semibold">
              No. Rekam Medis: {patient.noRekamMedis}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Nomor HP / WhatsApp</p>
            <p className="font-semibold text-slate-900">{patient.user.phone}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="font-semibold text-slate-900">{patient.user.email || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Tanggal Lahir</p>
            <p className="font-semibold text-slate-900">
              {patient.tanggalLahir.toLocaleDateString("id-ID")}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Jenis Kelamin</p>
            <p className="font-semibold text-slate-900">{patient.jenisKelamin}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pendidikan</p>
            <p className="font-semibold text-slate-900">{patient.pendidikan || "-"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pekerjaan</p>
            <p className="font-semibold text-slate-900">{patient.pekerjaan || "-"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
