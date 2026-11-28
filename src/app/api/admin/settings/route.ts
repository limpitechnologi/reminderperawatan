import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

// Default system & clinical configuration
let clinicSettings = {
  namaKlinik: "Klinik Utama Spesialis Gigi SmileCare",
  unitPoli: "Departemen Konservasi Gigi & Endodontik (Sp.KG)",
  alamatKlinik: "Jl. Kesehatan Medika No. 12, Jakarta Selatan",
  teleponKlinik: "0812-9988-7766",
  jamPraktik: "Senin – Sabtu, 08:30 – 17:30 WIB",
  // WhatsApp Gateway
  gatewayStatus: "CONNECTED",
  autoReminderH1: true,
  jamKirimReminder: "09:00",
  pesanTemplate:
    "Halo {NAMA_PASIEN}, kami dari klinik SmileCare Sp.KG mengingatkan jadwal kontrol perawatan saluran akar gigi #{NOMOR_GIGI} ke-{KUNJUNGAN_KE} pada {JADWAL_KONTROL}. Mohon konfirmasi kehadiran atau ajukan reschedule jika berhalangan. Terima kasih.",
  // Clinical Protocols
  intervalMedikasiHari: 14,
  maksimalReschedule: 2,
  ambangNoShowHari: 7,
};

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ settings: clinicSettings });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    clinicSettings = {
      ...clinicSettings,
      ...body,
    };

    return NextResponse.json({
      success: true,
      message: "Pengaturan klinik dan sistem berhasil disimpan.",
      settings: clinicSettings,
    });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
