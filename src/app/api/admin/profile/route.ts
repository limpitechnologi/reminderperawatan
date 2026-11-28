import { NextResponse } from "next/server";
import { getSession, setSessionCookie, verifyPassword, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const doctor = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });

  if (!doctor) {
    return NextResponse.json({ error: "Data dokter tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json({
    doctor: {
      ...doctor,
      spesialisasi: "Spesialis Konservasi Gigi (Sp.KG)",
      nomorStr: "STR-31.1.1.100.2.22.849201",
      nomorSip: "SIP.446/0821/DSP-DPMPTSP/2024",
      klinik: "Klinik Utama SmileCare Dental Center",
      jadwalPraktik: "Senin – Jumat, 09:00 – 17:00 WIB",
    },
  });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, email, phone, currentPassword, newPassword } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: "Nama dokter dan nomor telepon wajib diisi" },
        { status: 400 }
      );
    }

    const currentDoctor = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!currentDoctor) {
      return NextResponse.json({ error: "Dokter tidak ditemukan" }, { status: 404 });
    }

    let passwordHash = currentDoctor.password;

    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Masukkan password saat ini untuk mengganti kata sandi" },
          { status: 400 }
        );
      }
      const match = await verifyPassword(currentPassword, currentDoctor.password);
      if (!match) {
        return NextResponse.json(
          { error: "Password saat ini tidak cocok" },
          { status: 400 }
        );
      }
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "Password baru minimal 6 karakter" },
          { status: 400 }
        );
      }
      passwordHash = await hashPassword(newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        email: email || null,
        phone,
        password: passwordHash,
      },
    });

    // Refresh session cookie if name changed
    await setSessionCookie({
      userId: updated.id,
      name: updated.name,
      role: updated.role,
    });

    return NextResponse.json({
      success: true,
      message: "Profil dan kredensial dokter berhasil diperbarui.",
      doctor: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        phone: updated.phone,
      },
    });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json(
        { error: "Email atau nomor telepon telah digunakan akun lain." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Gagal memperbarui profil dokter." },
      { status: 500 }
    );
  }
}
