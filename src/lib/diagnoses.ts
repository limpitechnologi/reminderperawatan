export interface DiagnosisOption {
  id: string;
  label: string;
  kodeIcd: string;
  defaultVisits: number;
  kategori: "PULPA" | "APIKAL" | "KARIES";
  acuanTindakan?: string;
  catatanKunjungan?: string;
}

/**
 * Master data Diagnosis Penyakit Pulpa & Jaringan Periradikuler (K04)
 * serta Diagnosis Karies Gigi (K02) sesuai Tabel 2.1 PNPK / ICD-10.
 */
export const DIAGNOSIS_KARIES_OPTIONS: DiagnosisOption[] = [
  {
    id: "k02-0",
    label: "Karies terbatas pada email (caries limited to enamel/white spot lesions)",
    kodeIcd: "K02.0",
    defaultVisits: 1,
    kategori: "KARIES",
    acuanTindakan:
      "Edukasi kesehatan gigi, aplikasi fluor, dan perawatan noninvasif sesuai indikasi",
    catatanKunjungan: "1–3 kali; evaluasi berdasarkan risiko karies (JDIH Kemenkes).",
  },
  {
    id: "k02-1",
    label: "Karies dentin (caries of dentin)",
    kodeIcd: "K02.1",
    defaultVisits: 2,
    kategori: "KARIES",
    acuanTindakan: "Restorasi GIC/resin komposit sesuai kondisi lesi",
    catatanKunjungan: "1–3 kali untuk tindakan yang sesuai kriteria PNPK.",
  },
  {
    id: "k02-2",
    label: "Karies sementum (caries of cementum)",
    kodeIcd: "K02.2",
    defaultVisits: 1,
    kategori: "KARIES",
    acuanTindakan: "Restorasi karies akar menggunakan GIC/resin komposit bila memenuhi kriteria",
    catatanKunjungan: "1–2 kali untuk kondisi yang sesuai kriteria PNPK.",
  },
  {
    id: "k02-3",
    label: "Karies terhenti (arrested dental caries)",
    kodeIcd: "K02.3",
    defaultVisits: 1,
    kategori: "KARIES",
    acuanTindakan: "Evaluasi aktivitas lesi, edukasi, dan tindakan sesuai kondisi klinis",
    catatanKunjungan: "Tidak ditetapkan secara spesifik untuk kode ini saja.",
  },
  {
    id: "k02-4",
    label: "Odontoklasia (odontoclasia)",
    kodeIcd: "K02.4",
    defaultVisits: 1,
    kategori: "KARIES",
    acuanTindakan: "Pemeriksaan untuk menentukan penyebab dan tindakan yang sesuai",
    catatanKunjungan: "Tidak ditetapkan secara spesifik dalam PNPK karies yang dirujuk.",
  },
  {
    id: "k02-5",
    label: "Karies dengan keterlibatan pulpa (caries with pulp exposure)",
    kodeIcd: "K02.5",
    defaultVisits: 3,
    kategori: "KARIES",
    acuanTindakan: "Perawatan pulpa vital atau PSA, sesuai diagnosis pulpa dan kondisi klinis",
    catatanKunjungan:
      "Tidak ada satu jumlah kunjungan baku untuk semua K02.5; lihat diagnosis dan tindakan pulpa.",
  },
  {
    id: "k02-8",
    label: "Karies gigi lainnya (other dental caries)",
    kodeIcd: "K02.8",
    defaultVisits: 2,
    kategori: "KARIES",
    acuanTindakan:
      "Tindakan berdasarkan kondisi spesifik, misalnya perawatan pulpa pada gigi sulung",
    catatanKunjungan: "Tidak ditetapkan secara umum untuk kode ini; bergantung tindakan.",
  },
  {
    id: "k02-9",
    label: "Karies gigi tidak spesifik (dental caries, unspecified)",
    kodeIcd: "K02.9",
    defaultVisits: 1,
    kategori: "KARIES",
    acuanTindakan: "Pemeriksaan lebih lanjut untuk memastikan kedalaman lesi dan tindakan",
    catatanKunjungan: "Tidak dapat ditentukan hanya dari kode ini.",
  },
];

export const DIAGNOSIS_PULPA_OPTIONS: DiagnosisOption[] = [
  {
    id: "k04-0",
    label: "Pulpitis (pulpitis)",
    kodeIcd: "K04.0",
    defaultVisits: 3,
    kategori: "PULPA",
    acuanTindakan: "Perawatan pulpa vital atau PSA, bergantung pada jenis pulpitis",
    catatanKunjungan: "3–5 kali pada kategori pulpitis reversibel atau ireversibel dalam PNPK.",
  },
  {
    id: "k04-1",
    label: "Nekrosis pulpa (necrosis of pulp)",
    kodeIcd: "K04.1",
    defaultVisits: 3,
    kategori: "PULPA",
    acuanTindakan: "PSA nonvital",
    catatanKunjungan: "3–5 kali (Kementerian Kesehatan RI).",
  },
  {
    id: "pulpitis-irreversibel",
    label: "Pulpitis Irreversibel",
    kodeIcd: "K04.02",
    defaultVisits: 3,
    kategori: "PULPA",
    acuanTindakan: "PSA atau pulpektomi sesuai indikasi klinis",
    catatanKunjungan: "3–5 kali pada kategori pulpitis ireversibel.",
  },
  {
    id: "pulpitis-reversibel",
    label: "Pulpitis Reversibel",
    kodeIcd: "K04.01",
    defaultVisits: 2,
    kategori: "PULPA",
    acuanTindakan: "Perawatan pulpa vital / pulp capping",
    catatanKunjungan: "2–3 kali evaluasi vitalitas pulpa.",
  },
  {
    id: "k04-9-pulpa",
    label:
      "Penyakit pulpa dan jaringan periapikal lainnya/tidak spesifik (other and unspecified diseases of pulp and periapical tissues)",
    kodeIcd: "K04.9",
    defaultVisits: 2,
    kategori: "PULPA",
    acuanTindakan: "Ditentukan setelah diagnosis klinis diperjelas",
    catatanKunjungan: "Tidak ada jumlah kunjungan baku untuk seluruh kondisi dalam kode ini.",
  },
  ...DIAGNOSIS_KARIES_OPTIONS,
];

export const DIAGNOSIS_APIKAL_OPTIONS: DiagnosisOption[] = [
  {
    id: "k04-4",
    label: "Periodontitis apikal akut asal pulpa (acute apical periodontitis)",
    kodeIcd: "K04.4",
    defaultVisits: 3,
    kategori: "APIKAL",
    acuanTindakan: "PSA nonvital dan restorasi",
    catatanKunjungan:
      "3–5 kali untuk periodontitis apikal akut/kronis akar tunggal pada kondisi PNPK.",
  },
  {
    id: "k04-5",
    label: "Periodontitis apikal kronis (chronic apical periodontitis)",
    kodeIcd: "K04.5",
    defaultVisits: 3,
    kategori: "APIKAL",
    acuanTindakan: "PSA nonvital dan restorasi",
    catatanKunjungan: "3–5 kali untuk kondisi yang tercantum dalam PNPK.",
  },
  {
    id: "k04-6",
    label: "Abses periapikal dengan sinus (periapical abscess with sinus)",
    kodeIcd: "K04.6",
    defaultVisits: 3,
    kategori: "APIKAL",
    acuanTindakan: "Penanganan sumber infeksi dan perawatan endodontik sesuai diagnosis",
    catatanKunjungan:
      "Jumlah kunjungan ditetapkan berdasarkan kondisi klinis; tidak disamakan otomatis dengan K04.7.",
  },
  {
    id: "k04-7",
    label: "Abses periapikal tanpa sinus (periapical abscess without sinus)",
    kodeIcd: "K04.7",
    defaultVisits: 5,
    kategori: "APIKAL",
    acuanTindakan: "Drainase bila diperlukan, PSA nonvital, dan restorasi",
    catatanKunjungan: "5–6 kali pada kondisi yang dijelaskan dalam PNPK.",
  },
  {
    id: "k04-8",
    label: "Kista radikular (radicular cyst)",
    kodeIcd: "K04.8",
    defaultVisits: 5,
    kategori: "APIKAL",
    acuanTindakan:
      "PSA sebagai terapi awal pada kasus yang sesuai; dapat memerlukan bedah endodontik",
    catatanKunjungan: "Dapat lebih dari 5 kali, bergantung ukuran lesi dan kondisi sistemik pasien.",
  },
  {
    id: "k04-9-apikal",
    label:
      "Penyakit pulpa dan jaringan periapikal lainnya/tidak spesifik (other and unspecified diseases of pulp and periapical tissues)",
    kodeIcd: "K04.9",
    defaultVisits: 2,
    kategori: "APIKAL",
    acuanTindakan: "Ditentukan setelah diagnosis klinis diperjelas",
    catatanKunjungan: "Tidak ada jumlah kunjungan baku untuk seluruh kondisi dalam kode ini.",
  },
  {
    id: "normal-apical",
    label: "Normal Apical Tissues",
    kodeIcd: "K04.9",
    defaultVisits: 2,
    kategori: "APIKAL",
    acuanTindakan: "Evaluasi jaringan periapikal normal sesuai diagnosis pulpa",
  },
];

export const DEFAULT_FOKUS_PERAWATAN: string[] = [
  "Akses & Preparasi Saluran Akar",
  "Medikasi Intrakanal & Evaluasi",
  "Obturasi (Pengisian Saluran Akar)",
  "Restorasi Akhir & Evaluasi",
  "Kontrol Lanjutan",
];

export function getSuggestedFokus(visitNumber: number): string {
  return DEFAULT_FOKUS_PERAWATAN[visitNumber - 1] ?? `Kunjungan Kontrol ke-${visitNumber}`;
}
