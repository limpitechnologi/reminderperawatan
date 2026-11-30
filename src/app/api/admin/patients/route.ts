import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession, hashPassword } from "@/lib/auth";
import { getSuggestedFokus } from "@/lib/diagnoses";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get("status");

  const patients = await prisma.patient.findMany({
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      treatments: {
        orderBy: { createdAt: "desc" },
        include: {
          visits: { orderBy: { kunjunganKe: "asc" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const filtered = patients.filter((p) => {
    const latestTreatment = p.treatments[0];
    if (!statusFilter || statusFilter === "ALL") return true;
    if (statusFilter === "ON_PROGRESS") return latestTreatment?.status === "ON_PROGRESS";
    if (statusFilter === "COMPLETED") return latestTreatment?.status === "COMPLETED";
    if (statusFilter === "NO_SHOW") {
      return latestTreatment?.visits.some((v) => v.statusKehadiran === "NO_SHOW");
    }
    return true;
  });

  return NextResponse.json({ patients: filtered });
}

interface VisitInput {
  kunjunganKe: number;
  jadwalKontrol: string;
  fokusPerawatan?: string;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      phone,
      email,
      password,
      noRekamMedis,
      tanggalLahir,
      jenisKelamin,
      pendidikan,
      pekerjaan,
      nomorGigi,
      diagnosisPulpa,
      diagnosisApikal,
      kodeIcd,
      jumlahKunjungan,
      catatanKlinis,
      visits,
    } = body as {
      name: string;
      phone: string;
      email?: string;
      password?: string;
      noRekamMedis: string;
      tanggalLahir: string;
      jenisKelamin: string;
      pendidikan?: string;
      pekerjaan?: string;
      nomorGigi: string;
      diagnosisPulpa: string;
      diagnosisApikal: string;
      kodeIcd: string;
      jumlahKunjungan: number;
      catatanKlinis?: string;
      visits?: VisitInput[];
    };

    const trimmedName = name?.trim();
    const trimmedPhone = phone?.trim();
    const trimmedEmail = email?.trim() || null;
    const trimmedRm = noRekamMedis?.trim();

    if (!trimmedName || !trimmedPhone || !trimmedRm || !tanggalLahir || !diagnosisPulpa || !diagnosisApikal) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh data pasien dan diagnosa wajib." },
        { status: 400 }
      );
    }

    const dob = new Date(tanggalLahir);
    if (Number.isNaN(dob.getTime())) {
      return NextResponse.json(
        { error: "Format tanggal lahir tidak valid." },
        { status: 400 }
      );
    }

    // Validasi eksplisit agar pesan error akurat
    const [existingPhone, existingEmail, existingRm, doctorUser] = await Promise.all([
      prisma.user.findUnique({ where: { phone: trimmedPhone }, select: { id: true } }),
      trimmedEmail
        ? prisma.user.findUnique({ where: { email: trimmedEmail }, select: { id: true } })
        : Promise.resolve(null),
      prisma.patient.findUnique({ where: { noRekamMedis: trimmedRm }, select: { id: true } }),
      prisma.user.findUnique({ where: { id: session.userId }, select: { id: true } }),
    ]);

    if (!doctorUser) {
      return NextResponse.json(
        { error: "Sesi dokter tidak valid. Silakan keluar dan login ulang." },
        { status: 401 }
      );
    }
    if (existingPhone) {
      return NextResponse.json(
        { error: `Nomor HP "${trimmedPhone}" sudah terdaftar pada akun lain.` },
        { status: 409 }
      );
    }
    if (existingEmail) {
      return NextResponse.json(
        { error: `Email "${trimmedEmail}" sudah terdaftar pada akun lain.` },
        { status: 409 }
      );
    }
    if (existingRm) {
      return NextResponse.json(
        { error: `No. Rekam Medis "${trimmedRm}" sudah terdaftar.` },
        { status: 409 }
      );
    }

    const trimmedPassword = password?.trim();
    if (trimmedPassword && trimmedPassword.length < 6) {
      return NextResponse.json(
        { error: "Kata sandi awal pasien minimal 6 karakter." },
        { status: 400 }
      );
    }

    const plainPassword = trimmedPassword || "pasien123";
    const visitCount = Math.max(1, Math.min(20, Number(jumlahKunjungan) || 1));
    const hashedPassword = await hashPassword(plainPassword);
    const qrToken = randomUUID().replace(/-/g, "").slice(0, 16);

    const now = new Date();
    const visitPayloads = Array.from({ length: visitCount }, (_, idx) => {
      const i = idx + 1;
      const inputVisit = visits?.find((v) => v.kunjunganKe === i);
      const parsed = inputVisit?.jadwalKontrol ? new Date(inputVisit.jadwalKontrol) : null;
      const jadwalDate =
        parsed && !Number.isNaN(parsed.getTime())
          ? parsed
          : new Date(now.getTime() + i * 7 * 24 * 60 * 60 * 1000);
      return {
        kunjunganKe: i,
        jadwalKontrol: jadwalDate,
        fokusPerawatan: inputVisit?.fokusPerawatan || getSuggestedFokus(i),
      };
    });

    const created = await prisma.$transaction(
      async (tx) => {
        const user = await tx.user.create({
          data: {
            name: trimmedName,
            phone: trimmedPhone,
            email: trimmedEmail,
            password: hashedPassword,
            role: "PATIENT",
          },
        });

        const patient = await tx.patient.create({
          data: {
            userId: user.id,
            noRekamMedis: trimmedRm,
            tanggalLahir: dob,
            jenisKelamin: jenisKelamin || "Perempuan",
            pendidikan: pendidikan || null,
            pekerjaan: pekerjaan?.trim() || null,
            qrToken,
            accessPassword: plainPassword,
          },
        });

        const treatment = await tx.treatment.create({
          data: {
            patientId: patient.id,
            doctorId: doctorUser.id,
            nomorGigi: nomorGigi?.trim() || "-",
            diagnosisPulpa: diagnosisPulpa.trim(),
            diagnosisApikal: diagnosisApikal.trim(),
            kodeIcd: kodeIcd?.trim() || "-",
            jumlahKunjungan: visitCount,
            status: "ON_PROGRESS",
            catatanKlinis: catatanKlinis?.trim() || null,
          },
        });

        const createdVisits = await tx.visit.createManyAndReturn({
          data: visitPayloads.map((vp) => ({
            treatmentId: treatment.id,
            kunjunganKe: vp.kunjunganKe,
            jadwalKontrol: vp.jadwalKontrol,
            fokusPerawatan: vp.fokusPerawatan,
            statusKehadiran: "TERJADWAL",
          })),
        });

        await tx.reminder.createMany({
          data: createdVisits.map((visit) => ({
            visitId: visit.id,
            waktuKirim: new Date(visit.jadwalKontrol.getTime() - 24 * 60 * 60 * 1000),
            kanal: "WHATSAPP",
            statusKirim: "PENDING",
            pesan: `Halo ${user.name}, pengingat kunjungan kontrol ke-${visit.kunjunganKe} (${visit.fokusPerawatan}) pada ${visit.jadwalKontrol.toLocaleDateString("id-ID")}.`,
          })),
        });

        return { user, patient, treatment };
      },
      { maxWait: 10000, timeout: 30000 }
    );

    return NextResponse.json({ ok: true, patient: created.patient }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create patient error:", error);
    const prismaErr = error as { code?: string; meta?: { target?: string[] }; message?: string };
    if (prismaErr?.code === "P2002") {
      const target = prismaErr.meta?.target?.join(", ") || "data unik";
      return NextResponse.json(
        { error: `Data duplikat pada kolom: ${target}. Pastikan belum terdaftar.` },
        { status: 409 }
      );
    }
    if (prismaErr?.code === "P2028") {
      return NextResponse.json(
        { error: "Koneksi database timeout saat menyimpan data. Silakan coba lagi." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      {
        error: `Gagal menyimpan data pasien: ${prismaErr?.message || "Kesalahan server."}`,
      },
      { status: 500 }
    );
  }
}
