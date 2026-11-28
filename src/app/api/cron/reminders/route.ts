import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppMessage } from "@/lib/whatsapp";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const dueReminders = await prisma.reminder.findMany({
    where: {
      statusKirim: "PENDING",
      waktuKirim: { lte: now },
      visit: {
        statusKehadiran: { in: ["TERJADWAL", "RESCHEDULE"] },
      },
    },
    include: {
      visit: {
        include: {
          treatment: {
            include: {
              patient: { include: { user: true } },
            },
          },
        },
      },
    },
    take: 50,
  });

  const results = [];
  for (const reminder of dueReminders) {
    const patientUser = reminder.visit.treatment.patient.user;
    const message =
      reminder.pesan ||
      `Halo ${patientUser.name}, pengingat jadwal kontrol PSA ke-${reminder.visit.kunjunganKe} (${reminder.visit.fokusPerawatan}) pada ${reminder.visit.jadwalKontrol.toLocaleDateString("id-ID")}.`;

    const sendRes = await sendWhatsAppMessage(patientUser.phone, message);
    await prisma.reminder.update({
      where: { id: reminder.id },
      data: {
        statusKirim: sendRes.success ? "SENT" : "FAILED",
      },
    });
    results.push({ id: reminder.id, phone: patientUser.phone, status: sendRes.success ? "SENT" : "FAILED" });
  }

  return NextResponse.json({
    ok: true,
    processed: results.length,
    results,
  });
}
