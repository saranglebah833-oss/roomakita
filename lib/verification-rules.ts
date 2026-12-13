// Aturan verifikasi developer + inspeksi rumah (revisi arik, 2026-12-13).
// Aman diimpor client & server: tanpa akses DB/Node di file ini.

// Interpretasi "(minimal 8/10)" dari user: minimal 8 dokumen DISETUJUI
// dari 13 dokumen di bawah, DAN 4 dokumen inti wajib disetujui.
// Ubah dua konstanta ini kalau aturan bisnisnya berubah.
export const MIN_APPROVED_DOCS = 8;
export const CORE_DOCS = ["NIB", "SK_KEMENKUM", "NPWP", "SERTIFIKAT_TANAH"] as const;

export interface VerificationDocDef {
  type: string;
  label: string;
  description: string;
  core: boolean;
}

export const VERIFICATION_DOCS: VerificationDocDef[] = [
  { type: "KKPR", label: "KKPR (Kesesuaian Kegiatan Pemanfaatan Ruang)", description: "Memastikan lokasi tanah sesuai tata ruang untuk pembangunan perumahan.", core: false },
  { type: "PERSETUJUAN_LINGKUNGAN", label: "Persetujuan Lingkungan", description: "Berupa SPPL, UKL-UPL, atau AMDAL, tergantung skala dan dampak proyek.", core: false },
  { type: "SITE_PLAN", label: "Site Plan (Persetujuan)", description: "Persetujuan rencana tapak: pembagian kavling, jalan, drainase, RTH, dan fasilitas umum.", core: false },
  { type: "PEMATANGAN_TANAH", label: "Pematangan Tanah", description: "Perizinan/persetujuan pekerjaan cut and fill dan penyiapan lahan sesuai ketentuan.", core: false },
  { type: "PBG", label: "PBG (Persetujuan Bangunan Gedung)", description: "Persetujuan mendirikan bangunan sesuai standar teknis.", core: false },
  { type: "SLF", label: "SLF (Sertifikat Laik Fungsi)", description: "Bukti bangunan sudah memenuhi persyaratan laik fungsi.", core: false },
  { type: "PSU", label: "PSU (Prasarana, Sarana, dan Utilitas Umum)", description: "Pemenuhan jalan, drainase, penerangan, ruang terbuka hijau, dan fasilitas lainnya.", core: false },
  { type: "SERTIFIKAT_TANAH", label: "Sertifikat Tanah", description: "Legalitas kepemilikan dan status tanah, termasuk pemecahan sertifikat induk menjadi sertifikat kavling.", core: true },
  { type: "NIB", label: "NIB dan Perizinan Berusaha", description: "Legalitas badan usaha developer melalui OSS.", core: true },
  { type: "IZIN_AIR", label: "Izin Pemanfaatan Air dan Persetujuan Teknis", description: "Untuk pemanfaatan air tanah, pengelolaan air limbah, atau kegiatan terkait lainnya.", core: false },
  { type: "KTA", label: "KTA", description: "Kartu Tanda Anggota asosiasi pengembang.", core: false },
  { type: "SK_KEMENKUM", label: "SK Kemenkum", description: "Surat Keputusan pengesahan badan hukum dari Kementerian Hukum.", core: true },
  { type: "NPWP", label: "NPWP", description: "Nomor Pokok Wajib Pajak perusahaan developer.", core: true },
];

export const DOC_TYPES = VERIFICATION_DOCS.map((d) => d.type);
export const docLabel = (type: string) =>
  VERIFICATION_DOCS.find((d) => d.type === type)?.label ?? type;

export type DocStatus = "BELUM_DIKIRIM" | "MENUNGGU" | "DISETUJUI" | "DITOLAK";
export const DOC_STATUS_LABEL: Record<DocStatus, string> = {
  BELUM_DIKIRIM: "Belum Dikirim",
  MENUNGGU: "Menunggu Review",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
};

export interface DocProgress {
  approvedCount: number;
  totalDocs: number;
  minApproved: number;
  coreApproved: string[];
  coreMissing: string[];
  eligible: boolean;
  missing: string[];
}

export function docProgress(docs: { docType: string; status: string }[]): DocProgress {
  const approved = new Set(docs.filter((d) => d.status === "DISETUJUI").map((d) => d.docType));
  const coreMissing = CORE_DOCS.filter((c) => !approved.has(c));
  const missing: string[] = [];
  if (approved.size < MIN_APPROVED_DOCS)
    missing.push(`Dokumen disetujui baru ${approved.size}/${VERIFICATION_DOCS.length}, minimal ${MIN_APPROVED_DOCS}.`);
  if (coreMissing.length)
    missing.push(`Dokumen inti belum disetujui: ${coreMissing.map(docLabel).join(", ")}.`);
  return {
    approvedCount: approved.size,
    totalDocs: VERIFICATION_DOCS.length,
    minApproved: MIN_APPROVED_DOCS,
    coreApproved: CORE_DOCS.filter((c) => approved.has(c)),
    coreMissing: [...coreMissing],
    eligible: missing.length === 0,
    missing,
  };
}

// --- Inspeksi rumah ---
export const INSPECTION_COMPONENTS = [
  { key: "dindingStruktur", label: "Dinding dan Struktur Terlihat" },
  { key: "atapPlafon", label: "Atap dan Plafon" },
  { key: "instalasiListrik", label: "Instalasi Listrik" },
  { key: "instalasiAir", label: "Instalasi Air" },
  { key: "pintuJendela", label: "Pintu dan Jendela" },
  { key: "drainase", label: "Drainase" },
] as const;

export type InspectionKey = (typeof INSPECTION_COMPONENTS)[number]["key"];
export type InspectionScores = Record<InspectionKey, number>;
export type InspectionBand = "MERAH" | "KUNING" | "HIJAU";

export function inspectionTotal(scores: InspectionScores): number {
  const sum = INSPECTION_COMPONENTS.reduce((s, c) => s + (Number(scores[c.key]) || 0), 0);
  return Math.round((sum / INSPECTION_COMPONENTS.length) * 10) / 10;
}

// <50 merah, 50-70 kuning (50 dan 70 termasuk kuning), >70 hijau.
export function inspectionBand(total: number): InspectionBand {
  if (total > 70) return "HIJAU";
  if (total >= 50) return "KUNING";
  return "MERAH";
}

export const BAND_LABEL: Record<InspectionBand, string> = {
  MERAH: "Merah (<50%)",
  KUNING: "Kuning (50–70%)",
  HIJAU: "Hijau (>70%)",
};

export const BAND_CLS: Record<InspectionBand, string> = {
  MERAH: "bg-red-50 text-red-700 border-red-200",
  KUNING: "bg-amber-50 text-amber-700 border-amber-200",
  HIJAU: "bg-emerald-50 text-[#16A34A] border-emerald-200",
};

export function conditionLabel(score: number): string {
  if (score > 70) return "Baik";
  if (score >= 50) return "Cukup / Perlu Perbaikan";
  return "Buruk / Rusak";
}
