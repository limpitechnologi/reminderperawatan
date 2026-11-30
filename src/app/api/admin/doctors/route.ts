import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const doctors = await prisma.user.findMany({
    where: { role: "DOCTOR" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      spesialisasi: true,
      noStr: true,
      klinik: true,
      createdAt: true,
      _count: { select: { treatments: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ doctors });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, email, phone, password, spesialisasi, noStr, klinik } = body as {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      spesialisasi?: string;
      noStr?: string;
      klinik?: string;
    };

    const trimmedName = name?.trim();
    const trimmedEmail = email?.trim();
    const trimmedPhone = phone?.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
      return NextResponse.json(
        { error: "Nama lengkap, email, nomor HP, dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const [dupEmail, dupPhone] = await Promise.all([
      prisma.user.findUnique({ where: { email: trimmedEmail }, select: { id: true } }),
      prisma.user.findUnique({ where: { phone: trimmedPhone }, select: { id: true } }),
    ]);

    if (dupEmail) {
      return NextResponse.json(
        { error: `Email "${trimmedEmail}" sudah terdaftar pada akun lain.` },
        { status: 409 }
      );
    }

    if (dupPhone) {
      return NextResponse.json(
        { error: `Nomor HP "${trimmedPhone}" sudah terdaftar pada akun lain.` },
        { status: 409 }
      );
    }

    const hashedPassword = await hashPassword(password);

    const doctor = await prisma.user.create({
      data: {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        password: hashedPassword,
        role: "DOCTOR",
        spesialisasi: spesialisasi?.trim() || "Konservasi Gigi (Sp.KG)",
        noStr: noStr?.trim() || null,
        klinik: klinik?.trim() || "Klinik Gigi SmileCare",
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        spesialisasi: true,
        noStr: true,
        klinik: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { ok: true, message: `Akun dokter "${doctor.name}" berhasil dibuat.`, doctor },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create doctor error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat akun dokter baru." },
      { status: 500 }
    );
  }
}
