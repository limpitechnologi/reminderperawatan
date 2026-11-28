import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { VisitStatus } from "@/generated/prisma/client";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const visitId = Number(id);
  if (Number.isNaN(visitId)) {
    return NextResponse.json({ error: "ID kunjungan tidak valid" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { jadwalKontrol, fokusPerawatan, statusKehadiran, catatanKlinis } = body as {
      jadwalKontrol?: string;
      fokusPerawatan?: string;
      statusKehadiran?: VisitStatus;
      catatanKlinis?: string;
    };

    const existing = await prisma.visit.findUnique({
      where: { id: visitId },
      include: { treatment: { include: { patient: { include: { user: true } } } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Kunjungan tidak ditemukan" }, { status: 404 });
    }

    const isAttended =
      statusKehadiran === "HADIR_TEPAT_WAKTU" || statusKehadiran === "HADIR_RESCHEDULE";
    const isReschedule = statusKehadiran === "RESCHEDULE";

    const updated = await prisma.$transaction(async (tx) => {
      const visit = await tx.visit.update({
        where: { id: visitId },
        data: {
          ...(jadwalKontrol ? { jadwalKontrol: new Date(jadwalKontrol) } : {}),
          ...(fokusPerawatan !== undefined ? { fokusPerawatan } : {}),
          ...(statusKehadiran ? { statusKehadiran } : {}),
          ...(catatanKlinis !== undefined ? { catatanKlinis } : {}),
          ...(isAttended && !existing.tanggalHadir ? { tanggalHadir: new Date() } : {}),
          ...(isReschedule ? { jumlahReschedule: { increment: 1 } } : {}),
        },
      });

      if (jadwalKontrol) {
        const newSchedule = new Date(jadwalKontrol);
        await tx.reminder.updateMany({
          where: { visitId, statusKirim: "PENDING" },
          data: {
            waktuKirim: new Date(newSchedule.getTime() - 24 * 60 * 60 * 1000),
          },
        });
      }

      const allVisits = await tx.visit.findMany({
        where: { treatmentId: existing.treatmentId },
      });
      const allCompleted = allVisits.every(
        (v) => v.statusKehadiran === "HADIR_TEPAT_WAKTU" || v.statusKehadiran === "HADIR_RESCHEDULE"
      );

      await tx.treatment.update({
        where: { id: existing.treatmentId },
        data: { status: allCompleted ? "COMPLETED" : "ON_PROGRESS" },
      });

      return visit;
    });

    return NextResponse.json({ ok: true, visit: updated });
  } catch (error) {
    console.error("Update visit error:", error);
    return NextResponse.json({ error: "Gagal memperbarui kunjungan" }, { status: 500 });
  }
}
