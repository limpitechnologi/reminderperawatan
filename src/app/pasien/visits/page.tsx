import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Calendar, ChevronRight } from "lucide-react";

export default async function PasienVisitsPage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const treatment = await prisma.treatment.findFirst({
    where: { patientId: session.patientId },
    orderBy: { createdAt: "desc" },
    include: { visits: { orderBy: { kunjunganKe: "asc" } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950">Kunjungan Kontrol</h1>
        <p className="text-sm text-slate-600">
          Daftar lengkap jadwal kontrol Perawatan Saluran Akar (PSA) Anda.
        </p>
      </div>

      {!treatment ? (
        <div className="bg-white rounded-3xl p-8 text-center text-slate-500 border border-blue-100">
          Belum ada jadwal kunjungan yang ditetapkan dokter.
        </div>
      ) : (
        <div className="space-y-3">
          {treatment.visits.map((v) => {
            const isDone =
              v.statusKehadiran === "HADIR_TEPAT_WAKTU" ||
              v.statusKehadiran === "HADIR_RESCHEDULE";
            return (
              <Link
                key={v.id}
                href={`/pasien/visits/${v.id}`}
                className="bg-white rounded-2xl border border-blue-100 p-5 shadow-sm hover:border-blue-300 transition flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-extrabold text-blue-950">
                      Kontrol {v.kunjunganKe} — {v.fokusPerawatan}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {v.jadwalKontrol.toLocaleString("id-ID", {
                        dateStyle: "full",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isDone
                        ? "bg-emerald-100 text-emerald-700"
                        : v.statusKehadiran === "RESCHEDULE"
                          ? "bg-amber-100 text-amber-700"
                          : v.statusKehadiran === "NO_SHOW"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {v.statusKehadiran.replace(/_/g, " ")}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
