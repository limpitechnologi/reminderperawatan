export type QuizOptionKey = "A" | "B" | "C" | "D";

export interface QuizQuestion {
  id: number;
  question: string;
  options: Array<{
    key: QuizOptionKey;
    label: string;
  }>;
}

export const QUIZ_TITLE = "Kuis Pemahaman Perawatan Saluran Akar";
export const QUIZ_SUBTITLE = "Evaluasi pemahaman pasien pada akhir rangkaian perawatan";
export const QUIZ_INSTRUCTION =
  "Petunjuk: Bacalah setiap pertanyaan dengan teliti. Pilih satu jawaban yang paling tepat.";

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: "Apa tujuan utama perawatan saluran akar (PSA)?",
    options: [
      {
        key: "A",
        label: "Menghilangkan jaringan pulpa yang terinfeksi atau mengalami kerusakan dari dalam gigi",
      },
      { key: "B", label: "Memutihkan warna gigi agar terlihat lebih cerah" },
      { key: "C", label: "Menghilangkan karang gigi pada permukaan gigi" },
      { key: "D", label: "Mengganti seluruh gigi dengan gigi tiruan" },
    ],
  },
  {
    id: 2,
    question:
      "Mengapa pasien perlu datang kembali sesuai jadwal yang ditentukan dokter gigi selama perawatan PSA?",
    options: [
      {
        key: "A",
        label: "Agar dokter dapat melanjutkan tahapan perawatan dan mengevaluasi kondisi gigi",
      },
      { key: "B", label: "Agar gigi dapat langsung dicabut setelah kunjungan berikutnya" },
      { key: "C", label: "Agar pasien tidak perlu menjaga kebersihan gigi di rumah" },
      { key: "D", label: "Agar rasa sakit selalu hilang tanpa pemeriksaan" },
    ],
  },
  {
    id: 3,
    question: "Apa yang sebaiknya dilakukan jika tambalan sementara setelah kunjungan PSA terlepas?",
    options: [
      { key: "A", label: "Segera menghubungi dokter gigi untuk mendapatkan pemeriksaan" },
      { key: "B", label: "Membiarkan gigi terbuka sampai terasa sakit" },
      { key: "C", label: "Menutup lubang gigi menggunakan kapas sendiri" },
      { key: "D", label: "Menghentikan seluruh tahapan perawatan" },
    ],
  },
  {
    id: 4,
    question: "Bagaimana cara menjaga kebersihan gigi setelah menjalani perawatan saluran akar?",
    options: [
      { key: "A", label: "Menyikat gigi dua kali sehari dengan pasta gigi berfluorida" },
      { key: "B", label: "Menyikat gigi hanya ketika terasa kotor" },
      { key: "C", label: "Menghindari menyikat gigi pada gigi yang telah dirawat" },
      { key: "D", label: "Menggunakan obat kumur sebagai pengganti menyikat gigi" },
    ],
  },
  {
    id: 5,
    question:
      "Apa yang sebaiknya dilakukan pasien apabila mengalami pembengkakan atau nyeri yang semakin berat setelah PSA?",
    options: [
      { key: "A", label: "Segera menghubungi dokter gigi untuk mendapatkan pemeriksaan" },
      { key: "B", label: "Menunggu sampai jadwal kontrol berikutnya tanpa menghubungi dokter" },
      { key: "C", label: "Mengunyah makanan keras pada gigi tersebut" },
      { key: "D", label: "Menghentikan perawatan dan mengabaikan keluhan" },
    ],
  },
  {
    id: 6,
    question:
      "Manakah tindakan yang paling tepat dilakukan pasien untuk mendukung keberhasilan perawatan saluran akar (PSA)?",
    options: [
      { key: "A", label: "Menghentikan perawatan apabila rasa sakit sudah hilang." },
      {
        key: "B",
        label:
          "Menjaga kebersihan gigi dan mulut, mengikuti jadwal kunjungan yang ditentukan dokter gigi, serta menjalani restorasi akhir sesuai rencana perawatan.",
      },
      {
        key: "C",
        label:
          "Mengonsumsi obat pereda nyeri setiap kali gigi terasa tidak nyaman tanpa berkonsultasi dengan dokter gigi.",
      },
      {
        key: "D",
        label: "Menghindari menyikat gigi pada gigi yang sedang menjalani perawatan saluran akar.",
      },
    ],
  },
  {
    id: 7,
    question:
      "Mengapa gigi yang telah selesai menjalani PSA tetap memerlukan restorasi atau penambalan akhir sesuai indikasi dokter?",
    options: [
      { key: "A", label: "Untuk melindungi struktur gigi dan membantu mengembalikan fungsi gigi" },
      { key: "B", label: "Untuk menghilangkan kebutuhan menjaga kebersihan gigi" },
      { key: "C", label: "Untuk membuat gigi tidak pernah mengalami kerusakan lagi" },
      { key: "D", label: "Untuk menggantikan fungsi seluruh jaringan gusi" },
    ],
  },
  {
    id: 8,
    question:
      "Jika rasa sakit pada gigi sudah hilang, pasien boleh menghentikan tahapan PSA tanpa berkonsultasi kembali dengan dokter gigi.",
    options: [
      { key: "A", label: "Benar" },
      { key: "B", label: "Salah" },
    ],
  },
  {
    id: 9,
    question:
      "Gigi yang telah menjalani PSA tetap perlu disikat dan dibersihkan secara rutin seperti lainnya.",
    options: [
      { key: "A", label: "Benar" },
      { key: "B", label: "Salah" },
    ],
  },
  {
    id: 10,
    question:
      "Jika pasien tidak dapat menghadiri jadwal kunjungan lanjutan karena suatu keperluan, apa yang sebaiknya dilakukan?",
    options: [
      { key: "A", label: "Menghubungi klinik atau dokter gigi untuk mengatur jadwal kunjungan berikutnya" },
      { key: "B", label: "Tidak perlu datang kembali jika tidak terasa sakit" },
      { key: "C", label: "Menunggu sampai gigi terasa sakit kembali" },
      { key: "D", label: "Menghentikan perawatan tanpa memberi informasi kepada klinik" },
    ],
  },
];
