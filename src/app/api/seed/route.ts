import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

export async function POST() {
  try {
    const existingDoctor = await prisma.user.findFirst({
      where: { role: "DOCTOR" },
    });

    let doctor = existingDoctor;
    if (!doctor) {
      const passwordHash = await hashPassword("dokter123");
      doctor = await prisma.user.create({
        data: {
          name: "drg. Andi Pratama, Sp.KG",
          role: "DOCTOR",
          email: "dokter@smilecare.id",
          phone: "081200000001",
          password: passwordHash,
        },
      });
    }

    const educationCount = await prisma.education.count();
    if (educationCount === 0) {
      await prisma.education.createMany({
        data: [
          {
            judul: "Perawatan Saluran Akar (PSA)",
            kategori: "Edukasi PSA",
            jenisMedia: "VIDEO",
            urlMedia: "https://www.youtube.com/embed/dQw4w9WgXcQ",
            ringkasan:
              "Kenali proses, tujuan, dan hal penting sebelum serta sesudah menjalani Perawatan Saluran Akar (PSA).",
            konten:
              "Perawatan Saluran Akar (PSA) bertujuan membersihkan infeksi di dalam saluran akar gigi agar gigi tetap dapat dipertahankan.\n\nSetelah PSA, pastikan kamu:\n1. Tidak mengunyah makanan keras/lengket pada sisi gigi yang sedang dirawat.\n2. Menjaga kebersihan gigi dengan menyikat gigi 2x sehari secara lembut.\n3. Mengikuti jadwal kontrol tepat waktu agar proses obturasi dan restorasi akhir berjalan optimal.",
          },
          {
            judul: "Cara Menyikat Gigi yang Benar",
            kategori: "Kebersihan Gigi",
            jenisMedia: "TEXT",
            urlMedia: null,
            ringkasan:
              "Pelajari teknik menyikat gigi yang lembut dan efektif untuk menjaga kesehatan gigi selama masa perawatan.",
            konten:
              "Gunakan sikat gigi berbulu lembut (soft) dan pasta gigi berfluoride.\n\nLangkah menyikat gigi:\n1. Posisikan sikat 45 derajat terhadap gusi.\n2. Lakukan gerakan memutar kecil secara perlahan.\n3. Sikat seluruh permukaan luar, dalam, dan kunyah selama minimal 2 menit.\n4. Lakukan minimal 2 kali sehari: pagi setelah sarapan dan malam sebelum tidur.",
          },
          {
            judul: "Panduan Sebelum Kunjungan Kontrol",
            kategori: "Persiapan Kontrol",
            jenisMedia: "TEXT",
            urlMedia: null,
            ringkasan:
              "Checklist persiapan pasien sebelum datang ke klinik untuk kunjungan kontrol PSA.",
            konten:
              "Sebelum datang ke klinik, pastikan Anda:\n1. Membawa kartu pasien / menunjukkan QR Code SmileCare.\n2. Datang 15 menit lebih awal dari jadwal kontrol.\n3. Mencatat keluhan yang dirasakan sejak kunjungan terakhir (nyeri, bengkak, atau tambalan sementara lepas).\n4. Menghindari makanan keras pada sisi gigi yang dirawat.",
          },
        ],
      });
    }

    const patientCount = await prisma.patient.count();
    if (patientCount === 0) {
      const patientHash = await hashPassword("pasien123");
      const patientUser = await prisma.user.create({
        data: {
          name: "Sinta Maharani",
          role: "PATIENT",
          email: "sinta@smilecare.id",
          phone: "081234567890",
          password: patientHash,
        },
      });
      const patient = await prisma.patient.create({
        data: {
          userId: patientUser.id,
          noRekamMedis: "RM-00123",
          tanggalLahir: new Date("1998-05-14"),
          jenisKelamin: "Perempuan",
          pendidikan: "S1 / Diploma",
          pekerjaan: "Karyawan Swasta",
          qrToken: "demo-sinta-qr",
        },
      });
      const treatment = await prisma.treatment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          nomorGigi: "36",
          diagnosisPulpa: "Pulpitis Irreversibel",
          diagnosisApikal: "Symptomatic Apical Periodontitis",
          kodeIcd: "K04.02",
          jumlahKunjungan: 3,
          status: "ON_PROGRESS",
          catatanKlinis: "Pasien demo awal untuk pengujian.",
        },
      });
      const now = new Date();
      await prisma.visit.createMany({
        data: [
          {
            treatmentId: treatment.id,
            kunjunganKe: 1,
            jadwalKontrol: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            tanggalHadir: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            fokusPerawatan: "Akses & Preparasi Saluran Akar",
            statusKehadiran: "HADIR_TEPAT_WAKTU",
          },
          {
            treatmentId: treatment.id,
            kunjunganKe: 2,
            jadwalKontrol: new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000),
            fokusPerawatan: "Medikasi Intrakanal & Evaluasi",
            statusKehadiran: "TERJADWAL",
          },
          {
            treatmentId: treatment.id,
            kunjunganKe: 3,
            jadwalKontrol: new Date(now.getTime() + 18 * 24 * 60 * 60 * 1000),
            fokusPerawatan: "Obturasi (Pengisian Saluran Akar)",
            statusKehadiran: "TERJADWAL",
          },
        ],
      });
    }

    return NextResponse.json({
      ok: true,
      message: "Seed berhasil dijalankan",
      doctorEmail: doctor.email,
      samplePatientPhone: "081234567890",
    });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Gagal menjalankan seed database." },
      { status: 500 }
    );
  }
}
