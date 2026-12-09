export interface GuideStepItem {
  step: string;
  title: string;
  desc: string;
}

export const PATIENT_GUIDE_STEPS: GuideStepItem[] = [
  {
    step: "01",
    title: "Masuk via QR Code atau Login Manual",
    desc: "Pindai QR Code pada kartu kontrol pasien dari dokter untuk langsung masuk tanpa mengetik kata sandi, atau login manual memakai Email / Nomor HP dan Kata Sandi di halaman Login.",
  },
  {
    step: "02",
    title: "Cek Kredensial & Lengkapi Profil",
    desc: "Setelah masuk (terutama via QR Code), buka menu Profil untuk melihat Kata Sandi akun Anda serta melengkapi Email dan Nomor WhatsApp agar pengingat H-1 tersampaikan.",
  },
  {
    step: "03",
    title: "Pantau Jadwal Kontrol & Pengingat H-1",
    desc: "Lihat jadwal kunjungan berikutnya pada Beranda atau menu Kunjungan Kontrol. Apabila berhalangan hadir, ajukan perubahan jadwal (reschedule) langsung pada detail kunjungan.",
  },
  {
    step: "04",
    title: "Tonton Video & Baca Materi Edukasi PSA",
    desc: "Buka menu Edukasi untuk menonton video panduan serta membaca persiapan sebelum dan sesudah Perawatan Saluran Akar (PSA).",
  },
  {
    step: "05",
    title: "Kerjakan Kuis Pemahaman di Akhir Perawatan",
    desc: "Setelah seluruh jadwal kunjungan kontrol dinyatakan selesai oleh dokter, kerjakan 10 soal Kuis Pemahaman PSA satu per satu melalui banner di Beranda atau menu Kunjungan Kontrol.",
  },
];

export const DOCTOR_GUIDE_STEPS: GuideStepItem[] = [
  {
    step: "01",
    title: "Masuk Portal Dokter Sp.KG",
    desc: "Pilih peran Dokter Sp.KG pada halaman Login lalu masuk menggunakan email/nomor HP dan kata sandi akun dokter.",
  },
  {
    step: "02",
    title: "Tambah Pasien & Diagnosis ICD-10 (K02 / K04)",
    desc: "Buka menu Tambah Pasien, isi identitas pasien serta kata sandi awal (opsional), lalu pilih diagnosis K02/K04 dan atur rencana kunjungan sesuai acuan PNPK.",
  },
  {
    step: "03",
    title: "Unduh / Cetak Kartu QR Code Pasien",
    desc: "Di halaman Detail Pasien tab QR Code, unduh atau cetak QR Code beserta kredensial login manual untuk diberikan kepada pasien.",
  },
  {
    step: "04",
    title: "Verifikasi Kehadiran & Pantau Progres",
    desc: "Perbarui status kunjungan kontrol pasien melalui menu Jadwal, Monitoring, atau Detail Pasien hingga seluruh rangkaian perawatan selesai.",
  },
  {
    step: "05",
    title: "Kelola Kuis & Ekspor Data Laporan",
    desc: "Pantau jawaban kuis pasien beserta kunci jawaban dan kelola daftar soal di menu Kuis & Evaluasi, lalu unduh rekap kepatuhan & kuis (.XLSX / .CSV) di menu Laporan.",
  },
];
