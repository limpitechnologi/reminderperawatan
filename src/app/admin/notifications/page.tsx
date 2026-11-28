import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

export default async function AdminNotificationsPage() {
  const now = new Date();
  const visits = await prisma.visit.findMany({
    where: {
      statusKehadiran: { in: ["TERJADWAL", "NO_SHOW", "RESCHEDULE"] },
      jadwalKontrol: { lt: now },
    },
    include: {
      treatment: {
        include: {
          patient: { include: { user: true } },
        },
      },
    },
    orderBy: { jadwalKontrol: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Notifikasi &amp; Follow-Up</h1>
        <p className="text-sm text-slate-500">
          Daftar pasien yang belum hadir atau melewati jadwal kontrol untuk segera dihubungi.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold">
              <tr>
                <th className="px-5 py-3.5">Nama Pasien</th>
                <th className="px-5 py-3.5">Kasus</th>
                <th className="px-5 py-3.5">Jadwal Kontrol</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visits.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-500">
                    Semua pasien terjadwal hadir sesuai rencana.
                  </td>
                </tr>
              ) : (
                visits.map((v) => {
                  const patient = v.treatment.patient;
                  const msg = `Halo ${patient.user.name}, kami dari klinik SmileCare mengingatkan jadwal kontrol PSA ke-${v.kunjunganKe} (${v.fokusPerawatan}) pada ${v.jadwalKontrol.toLocaleDateString("id-ID")}. Mohon konfirmasi kehadiran Anda.`;
                  const waUrl = buildWhatsAppLink(patient.user.phone, msg);

                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/patients/${patient.id}`}
                          className="font-bold text-slate-900 hover:text-blue-600"
                        >
                          {patient.user.name}
                        </Link>
                        <p className="text-xs text-slate-500">{patient.user.phone}</p>
                      </td>
                      <td className="px-5 py-4 text-slate-700">{v.treatment.diagnosisPulpa}</td>
                      <td className="px-5 py-4 text-slate-700">
                        {v.jadwalKontrol.toLocaleDateString("id-ID", { dateStyle: "medium" })}
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
                          {v.statusKehadiran === "NO_SHOW" ? "Tidak Hadir" : "Melewati Jadwal"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Hubungi WA
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
