import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getSuggestedFokus } from "@/lib/diagnoses";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { treatmentId, jadwalKontrol, fokusPerawatan } = body as {
      treatmentId: number;
      jadwalKontrol: string;
      fokusPerawatan?: string;
    };

    const treatment = await prisma.treatment.findUnique({
      where: { id: Number(treatmentId) },
      include: {
        visits: true,
        patient: { include: { user: true } },
      },
    });

    if (!treatment) {
      return NextResponse.json({ error: "Rencana perawatan tidak ditemukan" }, { status: 404 });
    }

    const nextNumber = treatment.visits.length + 1;
    const jadwalDate = new Date(jadwalKontrol);

    const visit = await prisma.$transaction(async (tx) => {
      const created = await tx.visit.create({
        data: {
          treatmentId: treatment.id,
          kunjunganKe: nextNumber,
          jadwalKontrol: jadwalDate,
          fokusPerawatan: fokusPerawatan || getSuggestedFokus(nextNumber),
          statusKehadiran: "TERJADWAL",
        },
      });

      await tx.treatment.update({
        where: { id: treatment.id },
        data: { jumlahKunjungan: nextNumber, status: "ON_PROGRESS" },
      });

      await tx.reminder.create({
        data: {
          visitId: created.id,
          waktuKirim: new Date(jadwalDate.getTime() - 24 * 60 * 60 * 1000),
          kanal: "WHATSAPP",
          statusKirim: "PENDING",
          pesan: `Halo ${treatment.patient.user.name}, jadwal kontrol tambahan ke-${nextNumber} (${created.fokusPerawatan}) pada ${jadwalDate.toLocaleDateString("id-ID")}.`,
        },
      });

      return created;
    });

    return NextResponse.json({ ok: true, visit }, { status: 201 });
  } catch (error) {
    console.error("Add visit error:", error);
    return NextResponse.json({ error: "Gagal menambah jadwal kunjungan" }, { status: 500 });
  }
}
