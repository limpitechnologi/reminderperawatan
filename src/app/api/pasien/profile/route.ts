import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, setSessionCookie, verifyPassword } from "@/lib/auth";

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "PATIENT" || !session.patientId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      action,
      name,
      email,
      phone,
      tanggalLahir,
      jenisKelamin,
      pendidikan,
      pekerjaan,
      currentPassword,
      newPassword,
    } = body as {
      action?: "profile" | "password";
      name?: string;
      email?: string;
      phone?: string;
      tanggalLahir?: string;
      jenisKelamin?: string;
      pendidikan?: string;
      pekerjaan?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const patient = await prisma.patient.findUnique({
      where: { id: session.patientId },
      include: { user: true },
    });

    if (!patient) {
      return NextResponse.json({ error: "Data pasien tidak ditemukan." }, { status: 404 });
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

      const valid = await verifyPassword(currentPassword, patient.user.password);
      if (!valid) {
        return NextResponse.json(
          { error: "Kata sandi saat ini tidak sesuai." },
          { status: 400 }
        );
      }

      const hashedPassword = await hashPassword(newPassword);
      await prisma.$transaction([
        prisma.user.update({
          where: { id: patient.userId },
          data: { password: hashedPassword },
        }),
        prisma.patient.update({
          where: { id: patient.id },
          data: { accessPassword: newPassword },
        }),
      ]);

      return NextResponse.json({ ok: true, message: "Kata sandi berhasil diperbarui." });
    }

    const trimmedName = name?.trim();
    const trimmedPhone = phone?.trim();
    const trimmedEmail = email?.trim() || null;

    if (!trimmedName || !trimmedPhone || !tanggalLahir || !jenisKelamin) {
      return NextResponse.json(
        { error: "Nama lengkap, No. HP, tanggal lahir, dan jenis kelamin wajib diisi." },
        { status: 400 }
      );
    }

    const dob = new Date(tanggalLahir);
    if (Number.isNaN(dob.getTime())) {
      return NextResponse.json({ error: "Tanggal lahir tidak valid." }, { status: 400 });
    }

    const [dupPhone, dupEmail] = await Promise.all([
      prisma.user.findFirst({
        where: { phone: trimmedPhone, id: { not: patient.userId } },
        select: { id: true },
      }),
      trimmedEmail
        ? prisma.user.findFirst({
            where: { email: trimmedEmail, id: { not: patient.userId } },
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

    const updated = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: patient.userId },
        data: {
          name: trimmedName,
          phone: trimmedPhone,
          email: trimmedEmail,
        },
      });
      await tx.patient.update({
        where: { id: patient.id },
        data: {
          tanggalLahir: dob,
          jenisKelamin,
          pendidikan: pendidikan || null,
          pekerjaan: pekerjaan?.trim() || null,
        },
      });
      return updatedUser;
    });

    await setSessionCookie({
      userId: updated.id,
      name: updated.name,
      role: "PATIENT",
      patientId: patient.id,
      qrToken: patient.qrToken,
    });

    return NextResponse.json({ ok: true, message: "Profil pasien berhasil diperbarui." });
  } catch (error) {
    console.error("Patient profile update error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan profil." },
      { status: 500 }
    );
  }
}
