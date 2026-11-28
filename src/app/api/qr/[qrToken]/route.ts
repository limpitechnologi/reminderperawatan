import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/auth";

export async function POST(
  _request: Request,
  context: { params: Promise<{ qrToken: string }> }
) {
  try {
    const { qrToken } = await context.params;

    const patient = await prisma.patient.findUnique({
      where: { qrToken },
      include: { user: true },
    });

    if (!patient) {
      return NextResponse.json(
        { error: "QR Code tidak valid atau pasien tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.activityLog.create({
      data: {
        patientId: patient.id,
        jenisAktivitas: "SCAN_QR",
        referenceId: patient.id,
      },
    });

    await setSessionCookie({
      userId: patient.userId,
      name: patient.user.name,
      role: "PATIENT",
      patientId: patient.id,
      qrToken: patient.qrToken,
    });

    return NextResponse.json({
      ok: true,
      patientName: patient.user.name,
      redirectTo: "/pasien/dashboard",
    });
  } catch (error) {
    console.error("QR validation error:", error);
    return NextResponse.json(
      { error: "Gagal memvalidasi QR Code." },
      { status: 500 }
    );
  }
}
