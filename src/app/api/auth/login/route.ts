import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setSessionCookie, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password, role } = body as {
      identifier?: string;
      password?: string;
      role?: "DOCTOR" | "PATIENT";
    };

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/No. HP dan password wajib diisi" },
        { status: 400 }
      );
    }

    const trimmed = identifier.trim();
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: trimmed }, { phone: trimmed }],
        ...(role ? { role } : {}),
      },
      include: {
        patient: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan. Periksa email/No. HP Anda." },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Password salah." }, { status: 401 });
    }

    await setSessionCookie({
      userId: user.id,
      name: user.name,
      role: user.role,
      patientId: user.patient?.id,
      qrToken: user.patient?.qrToken,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        patientId: user.patient?.id ?? null,
      },
      redirectTo: user.role === "DOCTOR" ? "/admin/dashboard" : "/pasien/dashboard",
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server saat login." },
      { status: 500 }
    );
  }
}
