import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const patientId = Number(id);
  if (Number.isNaN(patientId)) {
    return NextResponse.json({ error: "ID pasien tidak valid" }, { status: 400 });
  }

  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      treatments: {
        orderBy: { createdAt: "desc" },
        include: {
          visits: {
            orderBy: { kunjunganKe: "asc" },
            include: { reminders: true },
          },
        },
      },
      activityLogs: {
        orderBy: { waktuAkses: "desc" },
        take: 25,
      },
    },
  });

  if (!patient) {
    return NextResponse.json({ error: "Pasien tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({ patient });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const patientId = Number(id);
  if (Number.isNaN(patientId)) {
    return NextResponse.json({ error: "ID pasien tidak valid" }, { status: 400 });
  }

  try {
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
      include: { user: { select: { id: true, role: true } } },
    });

    if (!patient) {
      return NextResponse.json({ error: "Pasien tidak ditemukan" }, { status: 404 });
    }

    if (patient.user.role !== "PATIENT") {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun non-pasien." },
        { status: 403 }
      );
    }

    // Menghapus User akan otomatis menghapus Patient, Treatment, Visit, Reminder, dan ActivityLog (onDelete: Cascade)
    await prisma.user.delete({
      where: { id: patient.userId },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Delete patient error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus data pasien." },
      { status: 500 }
    );
  }
}
