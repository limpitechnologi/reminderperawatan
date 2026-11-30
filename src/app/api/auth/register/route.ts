import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, email, password, tanggalLahir, jenisKelamin } = body as {
      name?: string;
      phone?: string;
      email?: string;
      password?: string;
      tanggalLahir?: string;
      jenisKelamin?: string;
    };

    // Validasi field wajib
    if (!name || !phone || !password || !tanggalLahir || !jenisKelamin) {
      return NextResponse.json(
        { error: "Nama, No. HP, password, tanggal lahir, dan jenis kelamin wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    // Cek duplikat nomor HP
    const existingPhone = await prisma.user.findFirst({ where: { phone: phone.trim() } });
    if (existingPhone) {
      return NextResponse.json(
        { error: "Nomor HP sudah terdaftar. Silakan login atau gunakan nomor lain." },
        { status: 409 }
      );
    }

    // Cek duplikat email (jika diisi)
    if (email) {
      const existingEmail = await prisma.user.findFirst({ where: { email: email.trim() } });
      if (existingEmail) {
        return NextResponse.json(
          { error: "Email sudah terdaftar. Silakan login atau gunakan email lain." },
          { status: 409 }
        );
      }
    }

    const hashedPassword = await hashPassword(password);

    // Generate nomor rekam medis unik: RM-YYYYMMDD-XXXX
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, "");
    const noRekamMedis = `RM-${dateStr}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    // Generate QR token unik
    const qrToken = crypto.randomUUID();

    // Buat User + Patient dalam satu transaksi
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email ? email.trim() : null,
        password: hashedPassword,
        role: "PATIENT",
        patient: {
          create: {
            noRekamMedis,
            tanggalLahir: new Date(tanggalLahir),
            jenisKelamin,
            qrToken,
            accessPassword: password,
          },
        },
      },
      include: { patient: true },
    });

    return NextResponse.json(
      {
        message: "Pendaftaran berhasil. Silakan login.",
        userId: user.id,
        noRekamMedis,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server. Coba lagi nanti." },
      { status: 500 }
    );
  }
}
