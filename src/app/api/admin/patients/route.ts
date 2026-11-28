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

    if (!name || !phone || !noRekamMedis || !tanggalLahir || !diagnosisPulpa || !diagnosisApikal) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh data pasien dan diagnosa wajib." },
        { status: 400 }
      );
    }

    const visitCount = Math.max(1, Math.min(20, Number(jumlahKunjungan) || 1));
    const hashedPassword = await hashPassword(password || "pasien123");
    const qrToken = randomUUID().replace(/-/g, "").slice(0, 16);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: name.trim(),
          phone: phone.trim(),
          email: email?.trim() || null,
          password: hashedPassword,
          role: "PATIENT",
        },
      });

      const patient = await tx.patient.create({
        data: {
          userId: user.id,
          noRekamMedis: noRekamMedis.trim(),
          tanggalLahir: new Date(tanggalLahir),
          jenisKelamin,
          pendidikan: pendidikan || null,
          pekerjaan: pekerjaan || null,
          qrToken,
        },
      });

      const treatment = await tx.treatment.create({
        data: {
          patientId: patient.id,
          doctorId: session.userId,
          nomorGigi: nomorGigi || "-",
          diagnosisPulpa,
          diagnosisApikal,
          kodeIcd: kodeIcd || "-",
          jumlahKunjungan: visitCount,
          status: "ON_PROGRESS",
          catatanKlinis: catatanKlinis || null,
        },
      });

      const now = new Date();
      for (let i = 1; i <= visitCount; i++) {
        const inputVisit = visits?.find((v) => v.kunjunganKe === i);
        const jadwalDate = inputVisit?.jadwalKontrol
          ? new Date(inputVisit.jadwalKontrol)
          : new Date(now.getTime() + i * 7 * 24 * 60 * 60 * 1000);

        const visit = await tx.visit.create({
          data: {
            treatmentId: treatment.id,
            kunjunganKe: i,
            jadwalKontrol: jadwalDate,
            fokusPerawatan: inputVisit?.fokusPerawatan || getSuggestedFokus(i),
            statusKehadiran: "TERJADWAL",
          },
        });

        const reminderTime = new Date(jadwalDate.getTime() - 24 * 60 * 60 * 1000);
        await tx.reminder.create({
          data: {
            visitId: visit.id,
            waktuKirim: reminderTime,
            kanal: "WHATSAPP",
            statusKirim: "PENDING",
            pesan: `Halo ${user.name}, pengingat kunjungan kontrol ke-${i} (${visit.fokusPerawatan}) pada ${jadwalDate.toLocaleDateString("id-ID")}.`,
          },
        });
      }

      return { user, patient, treatment };
    });

    return NextResponse.json({ ok: true, patient: created.patient }, { status: 201 });
  } catch (error) {
    console.error("Create patient error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan data pasien. Pastikan No. HP dan No. Rekam Medis belum terdaftar." },
      { status: 500 }
    );
  }
}
