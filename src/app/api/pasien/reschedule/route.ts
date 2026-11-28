import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.patientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { visitId, newDate, reason } = body as {
      visitId: number;
      newDate: string;
      reason?: string;
    };

    const visit = await prisma.visit.findUnique({
      where: { id: Number(visitId) },
      include: { treatment: true },
    });

    if (!visit || visit.treatment.patientId !== session.patientId) {
      return NextResponse.json({ error: "Jadwal kunjungan tidak ditemukan" }, { status: 404 });
    }

    const parsedDate = new Date(newDate);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Tanggal pengganti tidak valid" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.visit.update({
        where: { id: visit.id },
        data: {
          jadwalKontrol: parsedDate,
          statusKehadiran: "RESCHEDULE",
          jumlahReschedule: { increment: 1 },
          catatanKlinis: reason
            ? `${visit.catatanKlinis ? visit.catatanKlinis + "\n" : ""}[Permintaan Reschedule Pasien]: ${reason}`
            : visit.catatanKlinis,
        },
      });

      await tx.reminder.updateMany({
        where: { visitId: visit.id, statusKirim: "PENDING" },
        data: {
          waktuKirim: new Date(parsedDate.getTime() - 24 * 60 * 60 * 1000),
        },
      });

      await tx.activityLog.create({
        data: {
          patientId: session.patientId!,
          jenisAktivitas: "RESCHEDULE_REQUEST",
          referenceId: visit.id,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reschedule error:", error);
    return NextResponse.json({ error: "Gagal mengajukan perubahan jadwal" }, { status: 500 });
  }
}
