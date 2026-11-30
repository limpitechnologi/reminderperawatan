import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, setSessionCookie, verifyPassword } from "@/lib/auth";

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
      spesialisasi: true,
      noStr: true,
      klinik: true,
      alamatKlinik: true,
      jamPraktik: true,
      bio: true,
      createdAt: true,
    },
  });

  if (!doctor) {
    return NextResponse.json({ error: "Akun dokter tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ doctor });
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      action,
      name,
      email,
      phone,
      spesialisasi,
      noStr,
      klinik,
      alamatKlinik,
      jamPraktik,
      bio,
      currentPassword,
      newPassword,
    } = body as {
      action?: "profile" | "practice" | "password";
      name?: string;
      email?: string;
      phone?: string;
      spesialisasi?: string;
      noStr?: string;
      klinik?: string;
      alamatKlinik?: string;
      jamPraktik?: string;
      bio?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const existing = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Akun dokter tidak ditemukan." }, { status: 404 });
    }

    if (action === "password") {
      if (!currentPassword || !newPassword) {
        return NextResponse.json(
          { error: "Kata sandi saat ini dan kata sandi baru wajib diisi." },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "Kata sandi baru minimal 6 karakter." },
          { status: 400 }
        );
      }

      const valid = await verifyPassword(currentPassword, existing.password);
      if (!valid) {
        return NextResponse.json(
          { error: "Kata sandi saat ini tidak sesuai." },
          { status: 400 }
        );
      }

      const hashedPassword = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: existing.id },
        data: { password: hashedPassword },
      });

      return NextResponse.json({ ok: true, message: "Kata sandi berhasil diperbarui." });
    }

    if (action === "practice") {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          spesialisasi: spesialisasi?.trim() || null,
          noStr: noStr?.trim() || null,
          klinik: klinik?.trim() || null,
          alamatKlinik: alamatKlinik?.trim() || null,
          jamPraktik: jamPraktik?.trim() || null,
          bio: bio?.trim() || null,
        },
        select: {
          id: true,
          spesialisasi: true,
          noStr: true,
          klinik: true,
          alamatKlinik: true,
          jamPraktik: true,
          bio: true,
        },
      });

      return NextResponse.json({
        ok: true,
        message: "Informasi praktik & kredensial berhasil disimpan.",
        doctor: updated,
      });
    }

    // Default: update identitas & kontak login
    const trimmedName = name?.trim();
    const trimmedPhone = phone?.trim();
    const trimmedEmail = email?.trim() || null;

    if (!trimmedName || !trimmedPhone) {
      return NextResponse.json(
        { error: "Nama lengkap dan nomor HP wajib diisi." },
        { status: 400 }
      );
    }

    const [dupPhone, dupEmail] = await Promise.all([
      prisma.user.findFirst({
        where: { phone: trimmedPhone, id: { not: existing.id } },
        select: { id: true },
      }),
      trimmedEmail
        ? prisma.user.findFirst({
            where: { email: trimmedEmail, id: { not: existing.id } },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    if (dupPhone) {
      return NextResponse.json(
        { error: `Nomor HP "${trimmedPhone}" sudah digunakan akun lain.` },
        { status: 409 }
      );
    }

    if (dupEmail) {
      return NextResponse.json(
        { error: `Email "${trimmedEmail}" sudah digunakan akun lain.` },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        name: trimmedName,
        phone: trimmedPhone,
        email: trimmedEmail,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    await setSessionCookie({
      userId: updated.id,
      name: updated.name,
      role: "DOCTOR",
    });

    return NextResponse.json({
      ok: true,
      message: "Informasi akun dokter berhasil diperbarui.",
      doctor: updated,
    });
  } catch (error) {
    console.error("Doctor profile update error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan perubahan." },
      { status: 500 }
    );
  }
}
