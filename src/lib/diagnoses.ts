export interface DiagnosisOption {
  id: string;
  label: string;
  kodeIcd: string;
  defaultVisits: number;
  kategori: "PULPA" | "APIKAL";
}

/**
 * Master data Diagnosa Pulpa & Apikal sementara.
 * Dapat langsung diperbarui sesuai daftar diagnosa final dari dokter.
 */
export const DIAGNOSIS_PULPA_OPTIONS: DiagnosisOption[] = [
  { id: "pulpitis-irreversibel", label: "Pulpitis Irreversibel", kodeIcd: "K04.02", defaultVisits: 3, kategori: "PULPA" },
  { id: "nekrosis-pulpa", label: "Nekrosis Pulpa", kodeIcd: "K04.1", defaultVisits: 3, kategori: "PULPA" },
  { id: "pulpitis-reversibel", label: "Pulpitis Reversibel", kodeIcd: "K04.01", defaultVisits: 2, kategori: "PULPA" },
  { id: "previously-treated", label: "Previously Treated (Re-treatment)", kodeIcd: "K04.19", defaultVisits: 3, kategori: "PULPA" },
  { id: "previously-initiated", label: "Previously Initiated Therapy", kodeIcd: "K04.19", defaultVisits: 2, kategori: "PULPA" },
];

export const DIAGNOSIS_APIKAL_OPTIONS: DiagnosisOption[] = [
  { id: "normal-apical", label: "Normal Apical Tissues", kodeIcd: "K04.9", defaultVisits: 2, kategori: "APIKAL" },
  { id: "symptomatic-apical", label: "Symptomatic Apical Periodontitis", kodeIcd: "K04.4", defaultVisits: 3, kategori: "APIKAL" },
  { id: "asymptomatic-apical", label: "Asymptomatic Apical Periodontitis", kodeIcd: "K04.5", defaultVisits: 3, kategori: "APIKAL" },
  { id: "acute-apical-abscess", label: "Acute Apical Abscess", kodeIcd: "K04.7", defaultVisits: 4, kategori: "APIKAL" },
  { id: "chronic-apical-abscess", label: "Chronic Apical Abscess", kodeIcd: "K04.6", defaultVisits: 3, kategori: "APIKAL" },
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
