import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { Bell } from "lucide-react";

export default async function PasienNotificationsPage() {
  const session = await getSession();
  if (!session?.patientId) redirect("/login?role=patient");

  const reminders = await prisma.reminder.findMany({
    where: {
      visit: {
        treatment: { patientId: session.patientId },
      },
    },
    include: { visit: true },
    orderBy: { waktuKirim: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-blue-950">Notifikasi &amp; Pengingat</h1>
        <p className="text-sm text-slate-600">
          Riwayat pengingat jadwal kontrol dan informasi perawatan dari klinik.
        </p>
      </div>

      <div className="space-y-3">
        {reminders.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center text-slate-500 border border-blue-100">
            Belum ada notifikasi pengingat.
          </div>
        ) : (
          reminders.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-blue-100 p-4 shadow-sm flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm text-blue-950">
                    Pengingat Kontrol ke-{r.visit.kunjunganKe}
                  </p>
                  <span className="text-[11px] text-slate-400">
                    {r.waktuKirim.toLocaleDateString("id-ID")}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{r.pesan}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
