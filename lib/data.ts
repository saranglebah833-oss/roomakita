import { StageStatus, Role } from "@prisma/client";

export interface DemoUser {
  id: string;
  salokaId: string;
  fullName: string;
  nik?: string;
  npwp?: string;
  role: Role;
  referrerId?: string | null;
  walletBalance: number;
  pendingEscrow: number;
}

export interface DemoProperty {
  id: string;
  title: string;
  developer: string;
  price: number;
  certificateType: "SHM" | "HGB";
  isVerified: boolean;
  type: string;
  location: string;
  city?: string;
  developmentStatus?: "Siap Huni" | "Dalam Pembangunan" | "Tahap Pengembangan";
  description?: string;
  bedrooms: number;
  bathrooms: number;
  buildingArea: number;
  landArea: number;
  imageUrl: string;
  features: string[];
}

export type KavlingStatus = "kavling" | "pembangunan" | "ready_stock" | "proses_bank" | "dipesan" | "terjual";
export type KavlingKategori = "subsidi" | "komersil";

export interface DemoKavling {
  id: string;          // e.g. "RBG001H12"
  blok: string;        // "H"
  nomor: number;       // 12
  kategori: KavlingKategori;
  tipeUnit: string;    // "SERENA"
  luasBangunan: number; // 30 m²
  luasLahan: number;   // 60 m²
  kamarTidur: number;
  kamarMandi: number;
  harga: number;
  hargaPerMeter?: number;
  orientasi?: string;
  status: KavlingStatus;
  spesifikasi?: {
    atap: string;
    dinding: string;
    lantai: string;
    pondasi: string;
  };
}

const ORIENTATIONS = ["Utara", "Selatan", "Timur", "Barat", "Hook Timur"];

function kv(
  blok: string,
  nomor: number,
  kategori: KavlingKategori,
  status: KavlingStatus,
  tipeUnit: string,
  lb: number,
  ll: number,
  harga: number,
  kt = 2,
  km = 1,
  orientasi?: string
): DemoKavling {
  return {
    id: `RBG${blok}${nomor}`,
    blok,
    nomor,
    kategori,
    tipeUnit,
    luasBangunan: lb,
    luasLahan: ll,
    kamarTidur: kt,
    kamarMandi: km,
    harga,
    hargaPerMeter: Math.round(harga / Math.max(1, ll)),
    orientasi: orientasi || ORIENTATIONS[(blok.charCodeAt(0) + nomor) % ORIENTATIONS.length],
    status,
    spesifikasi: {
      atap: "Genteng Beton",
      dinding: kategori === "subsidi" ? "Bata Ringan" : "Hebel Premium",
      lantai: kategori === "subsidi" ? "Keramik 40x40" : "Granit 60x60",
      pondasi: "Batu Kumbung",
    },
  };
}

function buildBlockLots(
  specs: {
    blok: string;
    count: number;
    kategori: KavlingKategori;
    tipeUnit: string;
    lb: number;
    ll: number;
    harga: number;
    kt?: number;
    km?: number;
    statuses: KavlingStatus[];
  }[]
): DemoKavling[] {
  const result: DemoKavling[] = [];
  for (const s of specs) {
    for (let i = 1; i <= s.count; i++) {
      const st = s.statuses[(i - 1) % s.statuses.length];
      result.push(kv(s.blok, i, s.kategori, st, s.tipeUnit, s.lb, s.ll, s.harga, s.kt ?? 2, s.km ?? 1));
    }
  }
  return result;
}

export const SITEPLAN_DATA: Record<string, DemoKavling[]> = {
  "prop-royal-garden": [
    kv("A", 1, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 2, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 3, "komersil", "terjual", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 4, "komersil", "dipesan", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 5, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 6, "komersil", "terjual", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 7, "komersil", "dipesan", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 8, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 9, "komersil", "terjual", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 10, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 11, "komersil", "dipesan", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("A", 12, "komersil", "ready_stock", "Harmoni", 90, 72, 375_000_000, 3, 2),
    kv("B", 1, "komersil", "ready_stock", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 2, "komersil", "terjual", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 3, "komersil", "dipesan", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 4, "komersil", "ready_stock", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 5, "komersil", "terjual", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 6, "komersil", "ready_stock", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("C", 1, "komersil", "ready_stock", "Tipe 45", 45, 90, 550_000_000, 3, 2),
    kv("C", 2, "komersil", "dipesan", "Tipe 45", 45, 90, 550_000_000, 3, 2),
    kv("C", 3, "komersil", "terjual", "Tipe 45", 45, 90, 550_000_000, 3, 2),
    kv("C", 4, "komersil", "ready_stock", "Tipe 45", 45, 90, 550_000_000, 3, 2),
  ],
  "prop-modern-minimalis": [
    kv("A", 1, "komersil", "ready_stock", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("A", 2, "komersil", "ready_stock", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("A", 3, "komersil", "dipesan", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("A", 4, "komersil", "terjual", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("B", 1, "komersil", "ready_stock", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("B", 2, "komersil", "terjual", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
    kv("C", 1, "komersil", "ready_stock", "Cluster Harmoni", 60, 96, 450_000_000, 2, 1),
  ],
  "prop-tipe-36": [
    kv("A", 1, "komersil", "ready_stock", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("A", 2, "komersil", "dipesan", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("A", 3, "komersil", "terjual", "Tipe 36", 36, 72, 350_000_000, 2, 1),
    kv("B", 1, "komersil", "ready_stock", "Tipe 36", 36, 72, 350_000_000, 2, 1),
  ],
  "prop-tipe-45": [
    kv("A", 1, "komersil", "ready_stock", "Tipe 45", 45, 90, 550_000_000, 3, 2),
    kv("A", 2, "komersil", "terjual", "Tipe 45", 45, 90, 550_000_000, 3, 2),
    kv("B", 1, "komersil", "dipesan", "Tipe 45", 45, 90, 550_000_000, 3, 2),
  ],
  // Grand Saloka Residence Tipe 45/90 — campur komersil
  "prop-slk-b3-12": [
    // Blok A — Subsidi
    kv("A", 1, "subsidi", "terjual", "SERENA", 30, 60, 166_000_000),
    kv("A", 2, "subsidi", "terjual", "SERENA", 30, 60, 166_000_000),
    kv("A", 3, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("A", 4, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("A", 5, "subsidi", "ready_stock", "SERENA", 30, 60, 166_000_000),
    kv("A", 6, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("A", 7, "subsidi", "ready_stock", "SERENA", 30, 60, 166_000_000),
    kv("A", 8, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    // Blok B — Subsidi
    kv("B", 1, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 2, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 3, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 4, "subsidi", "terjual", "SERENA", 30, 60, 166_000_000),
    kv("B", 5, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 6, "subsidi", "ready_stock", "SERENA", 30, 60, 166_000_000),
    kv("B", 7, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 8, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 9, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    kv("B", 10, "subsidi", "proses_bank", "SERENA", 30, 60, 166_000_000),
    // Blok C — Komersil (kavling kosong)
    kv("C", 1, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 2, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 3, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 4, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 5, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 6, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 7, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 8, "komersil", "dipesan", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 9, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 10, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 11, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 12, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 13, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
    kv("C", 14, "komersil", "kavling", "ANGGREK", 45, 90, 450_000_000, 2, 1),
  ],
  "prop-slk-a1-04": [
    kv("A1", 1, "komersil", "dipesan", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A1", 2, "komersil", "terjual", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A1", 3, "komersil", "terjual", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A1", 4, "komersil", "proses_bank", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A1", 5, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A1", 6, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A2", 1, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A2", 2, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A2", 3, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("A2", 4, "komersil", "kavling", "MAWAR", 60, 120, 750_000_000, 3, 2),
    kv("B1", 1, "komersil", "ready_stock", "MELATI", 70, 140, 920_000_000, 4, 3),
    kv("B1", 2, "komersil", "ready_stock", "MELATI", 70, 140, 920_000_000, 4, 3),
    kv("B1", 3, "komersil", "kavling", "MELATI", 70, 140, 920_000_000, 4, 3),
    kv("B1", 4, "komersil", "kavling", "MELATI", 70, 140, 920_000_000, 4, 3),
    kv("B1", 5, "komersil", "kavling", "MELATI", 70, 140, 920_000_000, 4, 3),
    kv("B1", 6, "komersil", "kavling", "MELATI", 70, 140, 920_000_000, 4, 3),
  ],
  "prop-harmoni-c1": [
    // Blok C1 & C2 — Subsidi
    kv("C1", 1, "subsidi", "terjual", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 2, "subsidi", "terjual", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 3, "subsidi", "proses_bank", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 4, "subsidi", "terjual", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 5, "subsidi", "ready_stock", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 6, "subsidi", "proses_bank", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 7, "subsidi", "ready_stock", "CEMPAKA", 36, 72, 166_000_000),
    kv("C1", 8, "subsidi", "proses_bank", "CEMPAKA", 36, 72, 166_000_000),
    kv("C2", 1, "subsidi", "proses_bank", "CEMPAKA", 36, 72, 166_000_000),
    kv("C2", 2, "subsidi", "ready_stock", "CEMPAKA", 36, 72, 166_000_000),
    kv("C2", 3, "subsidi", "proses_bank", "CEMPAKA", 36, 72, 166_000_000),
    kv("C2", 4, "subsidi", "kavling", "CEMPAKA", 36, 72, 166_000_000),
    // Blok C3 — Komersil
    kv("C3", 1, "komersil", "kavling", "BOUGENVILLE", 50, 100, 480_000_000, 2, 2),
    kv("C3", 2, "komersil", "kavling", "BOUGENVILLE", 50, 100, 480_000_000, 2, 2),
    kv("C3", 3, "komersil", "dipesan", "BOUGENVILLE", 50, 100, 480_000_000, 2, 2),
    kv("C3", 4, "komersil", "ready_stock", "BOUGENVILLE", 50, 100, 480_000_000, 2, 2),
  ],
  "prop-bukit-e05": [
    // Blok E & F — Komersil
    kv("E", 1, "komersil", "ready_stock", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("E", 2, "komersil", "kavling", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("E", 3, "komersil", "dipesan", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("E", 4, "komersil", "kavling", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("E", 5, "komersil", "terjual", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("E", 6, "komersil", "ready_stock", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("F", 1, "komersil", "kavling", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("F", 2, "komersil", "kavling", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("F", 3, "komersil", "pembangunan", "JASMINE", 70, 140, 920_000_000, 4, 3),
    kv("F", 4, "komersil", "terjual", "JASMINE", 70, 140, 920_000_000, 4, 3),
    // Blok G — Subsidi
    kv("G", 1, "subsidi", "ready_stock", "KENANGA", 30, 60, 166_000_000),
    kv("G", 2, "subsidi", "proses_bank", "KENANGA", 30, 60, 166_000_000),
    kv("G", 3, "subsidi", "proses_bank", "KENANGA", 30, 60, 166_000_000),
    kv("G", 4, "subsidi", "terjual", "KENANGA", 30, 60, 166_000_000),
    kv("G", 5, "subsidi", "kavling", "KENANGA", 30, 60, 166_000_000),
    kv("G", 6, "subsidi", "ready_stock", "KENANGA", 30, 60, 166_000_000),
  ],
  "prop-arunika-01": buildBlockLots([
    { blok: "A", count: 8, kategori: "subsidi", tipeUnit: "ARUNIKA 36", lb: 36, ll: 60, harga: 166_000_000, statuses: ["terjual", "terjual", "proses_bank", "ready_stock", "kavling", "ready_stock", "dipesan", "kavling"] },
    { blok: "B", count: 8, kategori: "subsidi", tipeUnit: "ARUNIKA 36", lb: 36, ll: 72, harga: 185_000_000, statuses: ["ready_stock", "kavling", "proses_bank", "terjual", "kavling", "pembangunan", "ready_stock", "kavling"] },
    { blok: "C", count: 6, kategori: "komersil", tipeUnit: "ARUNIKA 54", lb: 54, ll: 105, harga: 495_000_000, kt: 3, km: 2, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock"] },
  ]),
  "prop-cendana-02": buildBlockLots([
    { blok: "A", count: 7, kategori: "komersil", tipeUnit: "CENDANA 45", lb: 45, ll: 90, harga: 520_000_000, kt: 2, km: 1, statuses: ["terjual", "ready_stock", "proses_bank", "kavling", "dipesan", "ready_stock", "kavling"] },
    { blok: "B", count: 7, kategori: "komersil", tipeUnit: "CENDANA 60", lb: 60, ll: 120, harga: 710_000_000, kt: 3, km: 2, statuses: ["ready_stock", "kavling", "terjual", "pembangunan", "kavling", "dipesan", "ready_stock"] },
    { blok: "C", count: 6, kategori: "komersil", tipeUnit: "CENDANA HOOK", lb: 72, ll: 150, harga: 890_000_000, kt: 3, km: 2, statuses: ["kavling", "dipesan", "ready_stock", "terjual", "kavling", "proses_bank"] },
  ]),
  "prop-nawasena-03": buildBlockLots([
    { blok: "A", count: 10, kategori: "subsidi", tipeUnit: "NAWASENA 30", lb: 30, ll: 60, harga: 166_000_000, statuses: ["terjual", "terjual", "ready_stock", "proses_bank", "kavling", "ready_stock", "terjual", "proses_bank", "kavling", "ready_stock"] },
    { blok: "B", count: 8, kategori: "komersil", tipeUnit: "NAWASENA 45", lb: 45, ll: 84, harga: 395_000_000, statuses: ["ready_stock", "kavling", "dipesan", "terjual", "pembangunan", "ready_stock", "kavling", "proses_bank"] },
  ]),
  "prop-sakura-04": buildBlockLots([
    { blok: "S1", count: 8, kategori: "komersil", tipeUnit: "SAKURA 48", lb: 48, ll: 90, harga: 580_000_000, kt: 2, km: 2, statuses: ["terjual", "ready_stock", "proses_bank", "kavling", "ready_stock", "dipesan", "terjual", "kavling"] },
    { blok: "S2", count: 8, kategori: "komersil", tipeUnit: "SAKURA 65", lb: 65, ll: 112, harga: 785_000_000, kt: 3, km: 2, statuses: ["kavling", "pembangunan", "ready_stock", "terjual", "dipesan", "kavling", "ready_stock", "proses_bank"] },
    { blok: "S3", count: 6, kategori: "komersil", tipeUnit: "SAKURA PRIME", lb: 85, ll: 135, harga: 1_050_000_000, kt: 4, km: 3, statuses: ["ready_stock", "kavling", "terjual", "dipesan", "kavling", "ready_stock"] },
  ]),
  "prop-puspa-05": buildBlockLots([
    { blok: "P1", count: 6, kategori: "komersil", tipeUnit: "PUSPA 55", lb: 55, ll: 105, harga: 640_000_000, kt: 3, km: 2, statuses: ["terjual", "ready_stock", "kavling", "dipesan", "proses_bank", "ready_stock"] },
    { blok: "P2", count: 6, kategori: "komersil", tipeUnit: "PUSPA 75", lb: 75, ll: 140, harga: 950_000_000, kt: 3, km: 3, statuses: ["kavling", "ready_stock", "terjual", "pembangunan", "kavling", "dipesan"] },
    { blok: "P3", count: 6, kategori: "komersil", tipeUnit: "PUSPA VILLA", lb: 95, ll: 180, harga: 1_350_000_000, kt: 4, km: 3, statuses: ["ready_stock", "kavling", "dipesan", "kavling", "terjual", "ready_stock"] },
  ]),
  "prop-parahyangan-06": buildBlockLots([
    { blok: "A", count: 10, kategori: "subsidi", tipeUnit: "PARAHYANGAN 36", lb: 36, ll: 66, harga: 175_000_000, statuses: ["terjual", "proses_bank", "ready_stock", "kavling", "terjual", "ready_stock", "dipesan", "kavling", "ready_stock", "kavling"] },
    { blok: "B", count: 10, kategori: "komersil", tipeUnit: "PARAHYANGAN 50", lb: 50, ll: 96, harga: 540_000_000, kt: 2, km: 2, statuses: ["ready_stock", "kavling", "terjual", "proses_bank", "pembangunan", "ready_stock", "dipesan", "kavling", "ready_stock", "kavling"] },
    { blok: "C", count: 8, kategori: "komersil", tipeUnit: "PARAHYANGAN 68", lb: 68, ll: 120, harga: 790_000_000, kt: 3, km: 2, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock", "pembangunan", "kavling"] },
  ]),
  "prop-sagara-07": buildBlockLots([
    { blok: "A", count: 12, kategori: "subsidi", tipeUnit: "SAGARA 32", lb: 32, ll: 60, harga: 166_000_000, statuses: ["terjual", "ready_stock", "kavling", "proses_bank", "ready_stock", "terjual", "kavling", "dipesan", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "B", count: 10, kategori: "komersil", tipeUnit: "SAGARA 48", lb: 48, ll: 90, harga: 465_000_000, kt: 2, km: 2, statuses: ["ready_stock", "kavling", "dipesan", "terjual", "kavling", "pembangunan", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "C", count: 8, kategori: "komersil", tipeUnit: "SAGARA HOOK", lb: 60, ll: 125, harga: 690_000_000, kt: 3, km: 2, statuses: ["kavling", "ready_stock", "dipesan", "kavling", "terjual", "ready_stock", "kavling", "pembangunan"] },
  ]),
  "prop-kirana-08": buildBlockLots([
    { blok: "K1", count: 10, kategori: "komersil", tipeUnit: "KIRANA 45", lb: 45, ll: 84, harga: 490_000_000, statuses: ["ready_stock", "terjual", "kavling", "proses_bank", "ready_stock", "dipesan", "kavling", "ready_stock", "terjual", "kavling"] },
    { blok: "K2", count: 10, kategori: "komersil", tipeUnit: "KIRANA 62", lb: 62, ll: 110, harga: 720_000_000, kt: 3, km: 2, statuses: ["kavling", "ready_stock", "pembangunan", "dipesan", "terjual", "kavling", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "K3", count: 8, kategori: "komersil", tipeUnit: "KIRANA PRIME", lb: 82, ll: 144, harga: 980_000_000, kt: 4, km: 3, statuses: ["ready_stock", "kavling", "dipesan", "terjual", "kavling", "ready_stock", "kavling", "pembangunan"] },
  ]),
  "prop-asri-09": buildBlockLots([
    { blok: "A", count: 12, kategori: "subsidi", tipeUnit: "ASRI 30", lb: 30, ll: 60, harga: 162_000_000, statuses: ["terjual", "terjual", "proses_bank", "ready_stock", "kavling", "ready_stock", "dipesan", "kavling", "terjual", "ready_stock", "kavling", "proses_bank"] },
    { blok: "B", count: 12, kategori: "subsidi", tipeUnit: "ASRI 36", lb: 36, ll: 72, harga: 178_000_000, statuses: ["ready_stock", "kavling", "proses_bank", "terjual", "kavling", "ready_stock", "pembangunan", "kavling", "ready_stock", "dipesan", "kavling", "ready_stock"] },
    { blok: "C", count: 6, kategori: "komersil", tipeUnit: "ASRI 45", lb: 45, ll: 90, harga: 385_000_000, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock"] },
  ]),
  "prop-citra-10": buildBlockLots([
    { blok: "E1", count: 10, kategori: "komersil", tipeUnit: "CITRA 54", lb: 54, ll: 105, harga: 615_000_000, kt: 3, km: 2, statuses: ["terjual", "ready_stock", "kavling", "proses_bank", "dipesan", "ready_stock", "kavling", "terjual", "ready_stock", "kavling"] },
    { blok: "E2", count: 10, kategori: "komersil", tipeUnit: "CITRA 70", lb: 70, ll: 128, harga: 860_000_000, kt: 3, km: 2, statuses: ["ready_stock", "kavling", "pembangunan", "terjual", "dipesan", "kavling", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "E3", count: 6, kategori: "komersil", tipeUnit: "CITRA BOULEVARD", lb: 90, ll: 160, harga: 1_220_000_000, kt: 4, km: 3, statuses: ["kavling", "ready_stock", "dipesan", "kavling", "terjual", "ready_stock"] },
  ]),
  "prop-lembang-11": buildBlockLots([
    { blok: "L1", count: 10, kategori: "komersil", tipeUnit: "LEMBANG 58", lb: 58, ll: 112, harga: 685_000_000, kt: 3, km: 2, statuses: ["ready_stock", "kavling", "terjual", "dipesan", "ready_stock", "kavling", "proses_bank", "ready_stock", "kavling", "pembangunan"] },
    { blok: "L2", count: 10, kategori: "komersil", tipeUnit: "LEMBANG VILLA", lb: 88, ll: 165, harga: 1_150_000_000, kt: 4, km: 3, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock", "kavling", "pembangunan", "ready_stock", "kavling"] },
    { blok: "L3", count: 8, kategori: "subsidi", tipeUnit: "LEMBANG 36", lb: 36, ll: 66, harga: 172_000_000, statuses: ["terjual", "proses_bank", "ready_stock", "kavling", "ready_stock", "terjual", "kavling", "ready_stock"] },
  ]),
  "prop-serpong-12": buildBlockLots([
    { blok: "T1", count: 10, kategori: "komersil", tipeUnit: "SERPONG 55", lb: 55, ll: 96, harga: 780_000_000, kt: 3, km: 2, statuses: ["terjual", "ready_stock", "proses_bank", "kavling", "dipesan", "ready_stock", "terjual", "kavling", "ready_stock", "kavling"] },
    { blok: "T2", count: 10, kategori: "komersil", tipeUnit: "SERPONG 72", lb: 72, ll: 120, harga: 1_080_000_000, kt: 3, km: 3, statuses: ["ready_stock", "kavling", "dipesan", "terjual", "pembangunan", "ready_stock", "kavling", "proses_bank", "ready_stock", "kavling"] },
    { blok: "T3", count: 8, kategori: "komersil", tipeUnit: "SERPONG PREMIERE", lb: 105, ll: 180, harga: 1_650_000_000, kt: 4, km: 3, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock", "kavling", "ready_stock"] },
  ]),
  "prop-merapi-13": buildBlockLots([
    { blok: "M1", count: 12, kategori: "subsidi", tipeUnit: "MERAPI 36", lb: 36, ll: 72, harga: 168_000_000, statuses: ["terjual", "ready_stock", "kavling", "proses_bank", "ready_stock", "terjual", "kavling", "dipesan", "ready_stock", "kavling", "ready_stock", "kavling"] },
    { blok: "M2", count: 10, kategori: "komersil", tipeUnit: "MERAPI 50", lb: 50, ll: 100, harga: 445_000_000, kt: 2, km: 2, statuses: ["ready_stock", "kavling", "dipesan", "terjual", "kavling", "pembangunan", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "M3", count: 6, kategori: "komersil", tipeUnit: "MERAPI 68", lb: 68, ll: 130, harga: 660_000_000, kt: 3, km: 2, statuses: ["kavling", "ready_stock", "dipesan", "terjual", "kavling", "ready_stock"] },
  ]),
  "prop-depok-14": buildBlockLots([
    { blok: "D1", count: 10, kategori: "komersil", tipeUnit: "MARGONDA 45", lb: 45, ll: 84, harga: 595_000_000, kt: 2, km: 2, statuses: ["terjual", "ready_stock", "kavling", "proses_bank", "ready_stock", "dipesan", "kavling", "terjual", "ready_stock", "kavling"] },
    { blok: "D2", count: 10, kategori: "komersil", tipeUnit: "MARGONDA 65", lb: 65, ll: 112, harga: 845_000_000, kt: 3, km: 2, statuses: ["ready_stock", "kavling", "pembangunan", "terjual", "dipesan", "kavling", "ready_stock", "kavling", "proses_bank", "ready_stock"] },
    { blok: "D3", count: 8, kategori: "subsidi", tipeUnit: "SAWANGAN 36", lb: 36, ll: 60, harga: 185_000_000, statuses: ["terjual", "terjual", "ready_stock", "proses_bank", "kavling", "ready_stock", "dipesan", "kavling"] },
  ]),
};

export interface DemoTransaction {
  id: string;
  propertyId: string;
  buyerId: string;
  currentStage: StageStatus;
  bookingFeePaid: boolean;
  holdExpiresAt: string;
  escrowAmount: number;
  createdAt: string;
  property?: DemoProperty;
  buyer?: DemoUser;
}

export interface DemoWalletLedger {
  id: string;
  userId: string;
  type: "CREDIT" | "DEBIT";
  amountGross: number;
  taxDeduction: number;
  amountNet: number;
  description: string;
  referenceUnit?: string;
  isVested: boolean;
  createdAt: string;
}

export interface DemoApprovalLog {
  id: string;
  transactionId: string;
  makerId: string;
  checkerId?: string | null;
  actionType: "PAYOUT_APPROVAL" | "AJB_SIGNOFF" | "PROPERTY_CERTIFICATE_VERIFY";
  isApproved: boolean;
  notes?: string;
  createdAt: string;
}

export interface DemoSupportTicket {
  id: string;
  ticketNumber: string;
  userName: string;
  userContact: string;
  category: "KPR & Uang Muka" | "Booking & Hak Tahan" | "Komisi & Wallet" | "Legalitas & Sertifikat" | "Lainnya";
  subject: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  assignedToRole: "CS_SERVICE";
  assignedAdminName: string;
  createdAt: string;
}

export const STAGES_LIST: {
  key: StageStatus;
  stepNumber: number;
  title: string;
  shortDesc: string;
  fullDesc: string;
}[] = [
    {
      key: "BOOKING_FEE",
      stepNumber: 1,
      title: "Booking Fee",
      shortDesc: "Rp 300.000 Terkunci",
      fullDesc: "Pembayaran komitmen booking unit Rp 300.000 dengan hak tahan 6 bulan.",
    },
    {
      key: "BERKAS_KPR",
      stepNumber: 2,
      title: "Berkas KPR",
      shortDesc: "Dokumen Lengkap",
      fullDesc: "Pengumpulan dan verifikasi berkas finansial konsumen (Slip gaji, rekening koran, SPT).",
    },
    {
      key: "SLIK_OJK",
      stepNumber: 3,
      title: "SLIK OJK",
      shortDesc: "Skor Kolektibilitas 1",
      fullDesc: "Pengecekan riwayat kredit melalui Sistem Layanan Informasi Keuangan OJK.",
    },
    {
      key: "SP3K_BANK",
      stepNumber: 4,
      title: "SP3K Bank",
      shortDesc: "Persetujuan Kredit",
      fullDesc: "Surat Penegasan Persetujuan Penyediaan Kredit (SP3K) diterbitkan bank rekanan.",
    },
    {
      key: "ESCROW_SYNC",
      stepNumber: 5,
      title: "Escrow Sync",
      shortDesc: "Sinkronisasi Saldo",
      fullDesc: "Sinkronisasi saldo escrow ke sistem Saloka Core Banking untuk kepastian pencairan.",
    },
    {
      key: "AKAD_KREDIT",
      stepNumber: 6,
      title: "Akad Kredit",
      shortDesc: "Tanda Tangan Bank",
      fullDesc: "Penandatanganan akad kredit resmi di hadapan perwakilan bank penyedia KPR.",
    },
    {
      key: "AJB_DISBURSE",
      stepNumber: 7,
      title: "AJB & Disburse",
      shortDesc: "Four-Eyes Signoff",
      fullDesc: "Penandatanganan Akta Jual Beli Notaris & pencairan dana komisi bertahap dengan pengawasan Four-Eyes.",
    },
    {
      key: "BAST_KUNCI",
      stepNumber: 8,
      title: "BAST & Kunci",
      shortDesc: "Serah Terima Rumah",
      fullDesc: "Berita Acara Serah Terima fisik rumah dan penyerahan kunci resmi ke pembeli.",
    },
  ];

// Initial mock state matching Stitch UI screens
export const INITIAL_USERS: DemoUser[] = [
  {
    id: "usr-sayyid",
    salokaId: "saloka_sayyid",
    fullName: "Mochammad Sayyid",
    nik: "3271012903920001",
    npwp: "92.819.340.1-412.000",
    role: "USER",
    walletBalance: 18450000,
    pendingEscrow: 4200000,
  },
  {
    id: "usr-rudi",
    salokaId: "saloka_rudi",
    fullName: "Rudi Hermawan",
    nik: "3271021405880003",
    npwp: "81.234.567.8-012.000",
    role: "USER",
    referrerId: "usr-sayyid",
    walletBalance: 0,
    pendingEscrow: 0,
  },
  {
    id: "usr-budi",
    salokaId: "saloka_budi",
    fullName: "Budi Santoso",
    nik: "3271040801850002",
    npwp: "71.987.654.3-123.000",
    role: "USER",
    referrerId: "usr-sayyid",
    walletBalance: 14200000,
    pendingEscrow: 2800000,
  },
  {
    id: "usr-dina",
    salokaId: "saloka_dina",
    fullName: "Dina Safitri",
    nik: "3271092004940004",
    npwp: "62.345.678.9-234.000",
    role: "USER",
    referrerId: "usr-budi",
    walletBalance: 6750000,
    pendingEscrow: 1400000,
  },
  {
    id: "usr-hendra-maker",
    salokaId: "admin_hendra",
    fullName: "Hendra Wijaya (Admin)",
    role: "ADMIN",
    walletBalance: 0,
    pendingEscrow: 0,
  },
  {
    id: "usr-siti-checker",
    salokaId: "admin_siti",
    fullName: "Siti Rahmawati (Admin)",
    role: "ADMIN",
    walletBalance: 0,
    pendingEscrow: 0,
  },
  {
    id: "usr-anisa-cs",
    salokaId: "admin_cs",
    fullName: "Anisa Permata (Admin)",
    role: "ADMIN",
    walletBalance: 0,
    pendingEscrow: 0,
  },
];

export const INITIAL_PROPERTIES: DemoProperty[] = [
  {
    id: "prop-modern-minimalis",
    title: "Rumah Modern Minimalis",
    developer: "PT Denisa",
    price: 450000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah",
    location: "Cluster Harmoni, Jakarta",
    city: "Jakarta",
    developmentStatus: "Siap Huni",
    description: "Rumah modern dengan desain minimalis dan lokasi strategis di dalam cluster. Cocok untuk keluarga muda.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 60,
    landArea: 96,
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    features: ["Taman", "Keamanan 24 Jam", "Area Parkir"],
  },
  {
    id: "prop-tipe-36",
    title: "Rumah Tipe 36",
    developer: "PT Denisa",
    price: 350000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah",
    location: "Cluster Harmoni, Bandung",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Rumah modern dengan desain minimalis yang cocok untuk keluarga muda. Lokasi strategis dan lingkungan nyaman.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 36,
    landArea: 72,
    imageUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
    features: ["Taman", "Keamanan 24 Jam", "Area Parkir"],
  },
  {
    id: "prop-tipe-45",
    title: "Rumah Tipe 45",
    developer: "PT Nusantara Properti",
    price: 550000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah",
    location: "Royal Garden, Surabaya",
    city: "Surabaya",
    developmentStatus: "Siap Huni",
    description: "Hunian keluarga bertata ruang lega dengan pencahayaan alami dan akses cepat menuju pusat kota Surabaya.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 45,
    landArea: 90,
    imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    features: ["Taman", "Keamanan 24 Jam", "Area Parkir"],
  },
  {
    id: "prop-royal-garden",
    title: "Royal Garden Residence",
    developer: "PT Denisa",
    price: 375000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah",
    location: "Jakarta Selatan",
    city: "Jakarta Selatan",
    developmentStatus: "Siap Huni",
    description: "Perumahan modern dengan siteplan Cluster A, Cluster B, dan Cluster C di kawasan hijau Jakarta Selatan.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 90,
    landArea: 72,
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    features: ["Taman", "Keamanan 24 Jam", "Area Parkir"],
  },
  {
    id: "prop-slk-b3-12",
    title: "Grand Saloka Residence • Tipe 45/90",
    developer: "PT Saloka Graha Perkasa",
    price: 450000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah Tapak Minimalis Modern",
    location: "Kawasan Saloka Hills Blok B3 No. 12, Semarang Barat",
    city: "Semarang",
    developmentStatus: "Siap Huni",
    description: "Hunian keluarga berkonsep modern minimalis dengan akses langsung tol Bawen, sistem keamanan 24 jam, dan kawasan terpadu subsidi hingga komersil.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 45,
    landArea: 90,
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    features: ["SHM Sudah Pecah Unit", "Listrik 1300 VA", "Air PAM Saloka Mandiri", "One Gate Security 24 Jam", "Dekat Exit Tol Bawen"],
  },
  {
    id: "prop-slk-a1-04",
    title: "Grand Saloka Residence • Tipe 60/120",
    developer: "PT Saloka Graha Perkasa",
    price: 750000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah 2 Lantai Mewah",
    location: "Boulevard Utama Blok A1 No. 04, Semarang Barat",
    city: "Semarang",
    developmentStatus: "Siap Huni",
    description: "Cluster eksklusif dua lantai di boulevard utama dengan carport dua mobil, kabel bawah tanah, serta akses clubhouse dan taman tematik.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 60,
    landArea: 120,
    imageUrl: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    features: ["SHM On Hand", "Carport 2 Mobil", "Underground Utility Cable", "Clubhouse & Kolam Renang"],
  },
  {
    id: "prop-harmoni-c1",
    title: "Cluster Harmoni Blok C1",
    developer: "PT Harmoni Asri Nusantara",
    price: 325000000,
    certificateType: "HGB",
    isVerified: true,
    type: "Rumah Subsidi Komersial",
    location: "Jl. Raya Ungaran Asri Blok C1 No. 09, Kab. Semarang",
    city: "Semarang",
    developmentStatus: "Dalam Pembangunan",
    description: "Perumahan asri ramah keluarga muda dengan pilihan unit subsidi pemerintah dan komersil berjarak 12 menit dari pusat kota Ungaran.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 36,
    landArea: 72,
    imageUrl: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
    features: ["HGB Induk & Siap Balik Nama", "Free Biaya KPR", "Subsidi Bunga Angsuran", "Taman Bermain Anak"],
  },
  {
    id: "prop-bukit-e05",
    title: "Bukit Saloka Indah • Tipe 70/140",
    developer: "PT Cipta Pesona Saloka",
    price: 920000000,
    certificateType: "SHM",
    isVerified: false,
    type: "Villa Modern Kontemporer",
    location: "Kawasan Puncak Bukit Saloka Kavling E-05, Ambarawa",
    city: "Semarang",
    developmentStatus: "Tahap Pengembangan",
    description: "Kawasan perbukitan sejuk menghadap danau dengan udara pegunungan dan tata ruang halaman belakang luas untuk pengembangan masa depan.",
    bedrooms: 4,
    bathrooms: 3,
    buildingArea: 70,
    landArea: 140,
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    features: ["View Danau Rawa Pening", "Legalitas On Verification", "Private Garden", "Smart Home IoT"],
  },
  {
    id: "prop-arunika-01",
    title: "Taman Arunika Residence",
    developer: "PT Arunika Karya Mandiri",
    price: 166000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Rumah Subsidi & Komersil",
    location: "Jl. Terusan Soreang-Cipatik Km 4, Soreang, Kab. Bandung",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Hunian strategis Bandung Selatan dengan akses 8 menit menuju Gerbang Tol Soroja, dilengkapi ruang terbuka hijau dan masjid kawasan.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 36,
    landArea: 60,
    imageUrl: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80",
    features: ["8 Menit ke Tol Soroja", "SHM Pecah Kavling", "Masjid & Taman Kawasan", "Row Jalan 8 Meter"],
  },
  {
    id: "prop-cendana-02",
    title: "Cendana Hills Bandung",
    developer: "PT Saloka Graha Perkasa",
    price: 520000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Cluster Modern Minimalis",
    location: "Jl. Raya Cileunyi-Jatinangor Blok A2, Bandung Timur",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Berada di koridor pendidikan Jatinangor-Cileunyi, ideal untuk hunian keluarga maupun investasi sewa dekat tol Cisumdawu.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 45,
    landArea: 90,
    imageUrl: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    features: ["5 Menit ke Tol Cileunyi", "One Gate System", "Air Artesis Bersih", "Area Komersial Depan"],
  },
  {
    id: "prop-nawasena-03",
    title: "Griya Nawasena Padalarang",
    developer: "PT Nawasena Propertindo",
    price: 395000000,
    certificateType: "HGB",
    isVerified: true,
    type: "Hunian Terjangkau TOD",
    location: "Jl. Raya Purwakarta-Padalarang, Bandung Barat",
    city: "Bandung",
    developmentStatus: "Dalam Pembangunan",
    description: "Hunian berorientasi transit dekat Stasiun Kereta Cepat Padalarang dengan tata blok teratur dan pilihan tipe subsidi maupun komersil.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 45,
    landArea: 84,
    imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80",
    features: ["10 Menit ke Stasiun KCIC", "Bebas Banjir", "Jogging Track", "Keamanan CCTV 24 Jam"],
  },
  {
    id: "prop-sakura-04",
    title: "Sakura Garden Estate",
    developer: "PT Kirana Mitra Sejati",
    price: 580000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Modern Japanese Cluster",
    location: "Koridor Cikarang Selatan, Kab. Bekasi",
    city: "Bekasi",
    developmentStatus: "Siap Huni",
    description: "Cluster bertema taman zen dengan efisiensi tata ruang tinggi, dekat kawasan industri serta pusat komersial Cikarang.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 48,
    landArea: 90,
    imageUrl: "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?auto=format&fit=crop&w=1200&q=80",
    features: ["Smart Door Lock", "Taman Zen Tematik", "Akses Tol Cibatu", "Clubhouse Penghuni"],
  },
  {
    id: "prop-puspa-05",
    title: "Grand Puspa Valley",
    developer: "PT Puspa Indah Realty",
    price: 640000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Eco Green Residence",
    location: "Kawasan Babakan Madang, Sentul, Kab. Bogor",
    city: "Bogor",
    developmentStatus: "Dalam Pembangunan",
    description: "Lingkungan berkontur hijau di kaki bukit Sentul dengan 35% area terbuka hijau, drainase tertutup, dan jalur pedestrian ramah keluarga.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 55,
    landArea: 105,
    imageUrl: "https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80",
    features: ["35% Ruang Terbuka Hijau", "12 Menit ke Tol Jagorawi", "Drainase Bawah Tanah", "Sport & Community Park"],
  },
  {
    id: "prop-parahyangan-06",
    title: "Bumi Parahyangan Asri",
    developer: "PT Saloka Graha Perkasa",
    price: 540000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Smart Cluster Keluarga",
    location: "Jl. Cihanjuang Atas, Cimahi Utara, Bandung",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Hunian sejuk di Cimahi Utara dengan pemandangan kota Bandung, tata jalan boulevard 10 meter, serta legalitas SHM siap akad.",
    bedrooms: 2,
    bathrooms: 2,
    buildingArea: 50,
    landArea: 96,
    imageUrl: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80",
    features: ["View Kota Bandung", "Boulevard 10 Meter", "Listrik 2200 VA", "Siap Akad Bank Rekanan"],
  },
  {
    id: "prop-sagara-07",
    title: "Sagara Residence Bandung",
    developer: "PT Sagara Bangun Persada",
    price: 166000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Kawasan Terpadu Subsidi & Komersil",
    location: "Jl. Raya Banjaran-Pameungpeuk, Bandung Selatan",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Kawasan perumahan luas di Bandung Selatan dengan kombinasi unit subsidi FLPP dan cluster komersil berfasilitas lengkap.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 32,
    landArea: 60,
    imageUrl: "https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=1200&q=80",
    features: ["Subsidi FLPP & Komersil", "Row Jalan 9 Meter", "Dekat RS & Sekolah", "One Gate Security"],
  },
  {
    id: "prop-kirana-08",
    title: "Kirana Park Buahbatu",
    developer: "PT Kirana Mitra Sejati",
    price: 490000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Urban Modern Cluster",
    location: "Koridor Buahbatu-Bojongsoang, Kab. Bandung",
    city: "Bandung",
    developmentStatus: "Siap Huni",
    description: "Cluster modern 7 menit dari Gerbang Tol Buahbatu dan kawasan Telkom University dengan potensi sewa dan nilai investasi tinggi.",
    bedrooms: 2,
    bathrooms: 2,
    buildingArea: 45,
    landArea: 84,
    imageUrl: "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?auto=format&fit=crop&w=1200&q=80",
    features: ["7 Menit ke Tol Buahbatu", "Underground Drainage", "Taman Tematik", "SHM Siap Balik Nama"],
  },
  {
    id: "prop-asri-09",
    title: "Bukit Asri Living",
    developer: "PT Harmoni Asri Nusantara",
    price: 162000000,
    certificateType: "HGB",
    isVerified: true,
    type: "Rumah Tapak Terjangkau",
    location: "Jl. Raya Majalaya-Rancaekek, Kab. Bandung",
    city: "Bandung",
    developmentStatus: "Dalam Pembangunan",
    description: "Perumahan bersubsidi dan komersil ringan cicilan dengan akses cepat stasiun kereta lokal dan kawasan industri Rancaekek.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 30,
    landArea: 60,
    imageUrl: "https://images.unsplash.com/photo-1598228723793-52759bba239c?auto=format&fit=crop&w=1200&q=80",
    features: ["DP Mulai 5%", "Dekat Stasiun Rancaekek", "Air Bersih Terpusat", "Masjid Lingkungan"],
  },
  {
    id: "prop-citra-10",
    title: "Harmoni Citra Estate",
    developer: "PT Saloka Graha Perkasa",
    price: 615000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Exclusive Boulevard Cluster",
    location: "Kawasan Tembalang-Banyumanik, Semarang Selatan",
    city: "Semarang",
    developmentStatus: "Siap Huni",
    description: "Hunian strategis dekat kampus UNDIP Tembalang dengan boulevard lebar, sistem keamanan terpadu, dan pilihan kavling siap bangun.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 54,
    landArea: 105,
    imageUrl: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80",
    features: ["Dekat Tol Tembalang", "Sport Club", "Listrik 2200 VA", "Carport 2 Mobil"],
  },
  {
    id: "prop-lembang-11",
    title: "Dago Lembang Highland",
    developer: "PT Arunika Karya Mandiri",
    price: 685000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Highland Resort Residence",
    location: "Jl. Maribaya-Lembang, Bandung Barat",
    city: "Bandung",
    developmentStatus: "Dalam Pembangunan",
    description: "Hunian berudara sejuk pegunungan Lembang dengan desain tropis modern dan ruang taman belakang luas.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 58,
    landArea: 112,
    imageUrl: "https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1200&q=80",
    features: ["View Pegunungan Lembang", "Water Heater Ready", "Clubhouse & Jogging Track", "SHM Pecah"],
  },
  {
    id: "prop-serpong-12",
    title: "Serpong Terrace Residence",
    developer: "PT Puspa Indah Realty",
    price: 780000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Smart Transit Cluster",
    location: "Koridor Cisauk-BSD Selatan, Kab. Tangerang",
    city: "Tangerang",
    developmentStatus: "Siap Huni",
    description: "Cluster modern 10 menit dari Stasiun KRL Cisauk dan akses Tol Serbaraja dengan spesifikasi bangunan premium.",
    bedrooms: 3,
    bathrooms: 2,
    buildingArea: 55,
    landArea: 96,
    imageUrl: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80",
    features: ["10 Menit ke Stasiun KRL", "Smart Home Lock", "Underground Utilities", "Children Playground"],
  },
  {
    id: "prop-merapi-13",
    title: "Taman Merapi Sleman",
    developer: "PT Nawasena Propertindo",
    price: 168000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Hunian Asri Jogja Utara",
    location: "Jl. Kaliurang Km 13, Ngaglik, Sleman, Yogyakarta",
    city: "Yogyakarta",
    developmentStatus: "Siap Huni",
    description: "Perumahan tenang bernuansa hijau di Sleman Utara dengan akses mudah ke pusat pendidikan dan ringroad Yogyakarta.",
    bedrooms: 2,
    bathrooms: 1,
    buildingArea: 36,
    landArea: 72,
    imageUrl: "https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1200&q=80",
    features: ["SHM Pekarangan", "15 Menit ke UII/UGM", "Lingkungan Tenang", "Sumur Bor Jernih"],
  },
  {
    id: "prop-depok-14",
    title: "Sawangan Green Park",
    developer: "PT Sagara Bangun Persada",
    price: 595000000,
    certificateType: "SHM",
    isVerified: true,
    type: "Family Cluster & Subsidi",
    location: "Jl. Raya Muchtar, Sawangan, Kota Depok",
    city: "Depok",
    developmentStatus: "Dalam Pembangunan",
    description: "Hunian keluarga dekat pintu Tol Desari (Depok-Antasari) dengan row jalan lebar dan taman bermain terpadu.",
    bedrooms: 2,
    bathrooms: 2,
    buildingArea: 45,
    landArea: 84,
    imageUrl: "https://images.unsplash.com/photo-1600607687644-c7171b42498f?auto=format&fit=crop&w=1200&q=80",
    features: ["8 Menit ke Tol Desari", "One Gate CCTV", "Area Komersil", "Bebas Banjir"],
  },
];

export function getSiteplanStats(propertyId: string) {
  const lots = SITEPLAN_DATA[propertyId] ?? [];
  const total = lots.length;
  const available = lots.filter((l) => l.status === "kavling" || l.status === "ready_stock" || l.status === "pembangunan").length;
  const reserved = lots.filter((l) => l.status === "proses_bank" || l.status === "dipesan").length;
  const sold = lots.filter((l) => l.status === "terjual").length;
  return { total, available, reserved, sold };
}

export function getAllSiteplanStats() {
  const allLots = Object.values(SITEPLAN_DATA).flat();
  const total = allLots.length;
  const available = allLots.filter((l) => l.status === "kavling" || l.status === "ready_stock" || l.status === "pembangunan").length;
  const reserved = allLots.filter((l) => l.status === "proses_bank" || l.status === "dipesan").length;
  const sold = allLots.filter((l) => l.status === "terjual").length;
  const developers = Array.from(new Set(INITIAL_PROPERTIES.map((p) => p.developer)));
  return {
    totalProjects: INITIAL_PROPERTIES.length,
    totalDevelopers: developers.length,
    totalKavling: total,
    available,
    reserved,
    sold,
  };
}

export const INITIAL_TRANSACTIONS: DemoTransaction[] = [
  {
    id: "trx-88129",
    propertyId: "prop-slk-b3-12",
    buyerId: "usr-rudi",
    currentStage: "SP3K_BANK",
    bookingFeePaid: true,
    holdExpiresAt: "2025-10-18T00:00:00.000Z",
    escrowAmount: 4200000,
    createdAt: "2025-05-01T08:00:00.000Z",
  },
  {
    id: "trx-88130",
    propertyId: "prop-slk-a1-04",
    buyerId: "usr-dina",
    currentStage: "AJB_DISBURSE",
    bookingFeePaid: true,
    holdExpiresAt: "2025-12-15T00:00:00.000Z",
    escrowAmount: 9000000,
    createdAt: "2025-03-15T08:00:00.000Z",
  },
];

export const INITIAL_LEDGER_ENTRIES: DemoWalletLedger[] = [
  {
    id: "ldg-001",
    userId: "usr-sayyid",
    type: "CREDIT",
    amountGross: 1500000,
    taxDeduction: 37500, // 2.5% PPh21 (with NPWP)
    amountNet: 1462500,
    description: "Komisi Referal Level 2 (Mitra: @dina_safitri)",
    referenceUnit: "Grand Saloka Residence A-12",
    isVested: true,
    createdAt: "2025-06-15T14:20:00Z",
  },
  {
    id: "ldg-002",
    userId: "usr-sayyid",
    type: "DEBIT",
    amountGross: 5000000,
    taxDeduction: 0,
    amountNet: 5000000,
    description: "Penarikan Saldo Otomatis (Transfer BCA •••• 8291)",
    referenceUnit: "WD-881903-ID",
    isVested: true,
    createdAt: "2025-06-12T09:15:00Z",
  },
  {
    id: "ldg-003",
    userId: "usr-sayyid",
    type: "CREDIT",
    amountGross: 10000000,
    taxDeduction: 250000, // 2.5% PPh21
    amountNet: 9750000,
    description: "Closing Fee Agency Direct (Klien: Andi Prasetyo)",
    referenceUnit: "Cluster Harmoni Blok C1",
    isVested: true,
    createdAt: "2025-06-04T16:45:00Z",
  },
  {
    id: "ldg-004",
    userId: "usr-sayyid",
    type: "CREDIT",
    amountGross: 3000000,
    taxDeduction: 75000, // 2.5% PPh21
    amountNet: 2925000,
    description: "Komisi Referal Level 1 (Mitra: @budi_broker)",
    referenceUnit: "Grand Saloka Residence B-08",
    isVested: true,
    createdAt: "2025-05-28T11:30:00Z",
  },
  {
    id: "ldg-005",
    userId: "usr-sayyid",
    type: "DEBIT",
    amountGross: 300000,
    taxDeduction: 0,
    amountNet: 300000,
    description: "Booking Lock Fee (6 Bulan Hak Tahan Unit)",
    referenceUnit: "Grand Saloka Residence B3-12",
    isVested: true,
    createdAt: "2025-05-20T10:00:00Z",
  },
];

export const INITIAL_APPROVALS: DemoApprovalLog[] = [
  {
    id: "appr-001",
    transactionId: "trx-88130",
    makerId: "usr-hendra-maker",
    checkerId: null,
    actionType: "AJB_SIGNOFF",
    isApproved: false,
    notes: "Berkas AJB Notaris & Bukti Setor Pajak BPHTB telah divalidasi. Menunggu signoff Checker Legal.",
    createdAt: "2025-06-14T10:00:00.000Z",
  },
  {
    id: "appr-002",
    transactionId: "trx-88129",
    makerId: "usr-hendra-maker",
    checkerId: "usr-siti-checker",
    actionType: "PAYOUT_APPROVAL",
    isApproved: true,
    notes: "Pencairan Uang Muka & Biaya Appraisal Bank Mandiri lolos verifikasi dual control.",
    createdAt: "2025-06-05T09:30:00.000Z",
  },
];

export const INITIAL_TICKETS: DemoSupportTicket[] = [
  {
    id: "tkt-001",
    ticketNumber: "TKT-8012",
    userName: "Rudi Hermawan",
    userContact: "+62 812-9876-5432 (rudi.hermawan@gmail.com)",
    category: "Booking & Hak Tahan",
    subject: "Konfirmasi Hak Tahan Unit 6 Bulan Blok B3 No. 12",
    description: "Halo CS Service, saya sudah setor komitmen booking Rp 300.000 via dompet. Mohon bantuan konfirmasi apakah sertifikat unit sudah terkunci penuh selama 180 hari sebelum saya siapkan berkas DP KPR 5%.",
    status: "OPEN",
    assignedToRole: "CS_SERVICE",
    assignedAdminName: "Anisa Permata (CS Service)",
    createdAt: "2026-10-24T03:30:00.000Z",
  },
  {
    id: "tkt-002",
    ticketNumber: "TKT-7940",
    userName: "Budi Santoso",
    userContact: "+62 813-8822-1190 (budi.agency@saloka.id)",
    category: "Komisi & Wallet",
    subject: "Upgrade Lisensi Agency & Sinkronisasi Komisi Level 2-5",
    description: "Saya baru saja menyelesaikan pembayaran lisensi Agency Rp 700.000. Mohon bantuan CS Service untuk memverifikasi aktivasi pohon referal saya agar komisi tim downline saya langsung masuk ke dompet.",
    status: "IN_PROGRESS",
    assignedToRole: "CS_SERVICE",
    assignedAdminName: "Anisa Permata (CS Service)",
    createdAt: "2026-10-23T18:15:00.000Z",
  },
];

// Global in-memory storage for reactive simulation
class StoreManager {
  users = [...INITIAL_USERS];
  properties = [...INITIAL_PROPERTIES];
  transactions = [...INITIAL_TRANSACTIONS];
  ledgers = [...INITIAL_LEDGER_ENTRIES];
  approvals = [...INITIAL_APPROVALS];
  tickets = [...INITIAL_TICKETS];

  getCurrentUser() {
    return this.users[0]; // Mochammad Sayyid
  }

  getUser(id: string) {
    return this.users.find((u) => u.id === id || u.salokaId === id);
  }

  getProperty(id: string) {
    return this.properties.find((p) => p.id === id);
  }

  getTransaction(id: string) {
    const trx = this.transactions.find((t) => t.id === id);
    if (!trx) return null;
    return {
      ...trx,
      property: this.getProperty(trx.propertyId),
      buyer: this.getUser(trx.buyerId),
    };
  }

  updateTransactionStage(id: string, nextStage: StageStatus) {
    const trx = this.transactions.find((t) => t.id === id);
    if (trx) {
      trx.currentStage = nextStage;
      return true;
    }
    return false;
  }

  addLedgerEntry(entry: Omit<DemoWalletLedger, "id" | "createdAt">) {
    const newEntry: DemoWalletLedger = {
      ...entry,
      id: `ldg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    this.ledgers.unshift(newEntry);

    // Update user balance
    const user = this.getUser(entry.userId);
    if (user && entry.isVested) {
      if (entry.type === "CREDIT") {
        user.walletBalance += entry.amountNet;
      } else {
        user.walletBalance -= entry.amountNet;
      }
    }
    return newEntry;
  }

  signoffApproval(approvalId: string, checkerId: string) {
    const appr = this.approvals.find((a) => a.id === approvalId);
    if (!appr) throw new Error("Approval record tidak ditemukan.");
    if (appr.makerId === checkerId) {
      throw new Error("Pelanggaran Four-Eyes: Checker tidak boleh sama dengan Maker!");
    }
    appr.checkerId = checkerId;
    appr.isApproved = true;
    return appr;
  }

  getTickets = () => {
    if (!this.tickets) this.tickets = [...INITIAL_TICKETS];
    return this.tickets;
  };

  getTicket = (id: string) => {
    if (!this.tickets) this.tickets = [...INITIAL_TICKETS];
    return this.tickets.find((t) => t.id === id || t.ticketNumber === id);
  };

  createTicket = (data: {
    userName: string;
    userContact: string;
    category: DemoSupportTicket["category"];
    subject: string;
    description: string;
  }): DemoSupportTicket => {
    if (!this.tickets) this.tickets = [...INITIAL_TICKETS];
    const num = Math.floor(1000 + Math.random() * 9000);
    const newTicket: DemoSupportTicket = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `TKT-${num}`,
      userName: data.userName || "Pengguna RoomaKita",
      userContact: data.userContact || "Kontak Belum Terisi",
      category: data.category || "Lainnya",
      subject: data.subject || "Permintaan Bantuan CS Manusia",
      description: data.description,
      status: "OPEN",
      assignedToRole: "CS_SERVICE",
      assignedAdminName: "Anisa Permata (CS Service)",
      createdAt: new Date().toISOString(),
    };
    this.tickets.unshift(newTicket);
    return newTicket;
  };

  updateTicketStatus = (id: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED"): DemoSupportTicket => {
    if (!this.tickets) this.tickets = [...INITIAL_TICKETS];
    const ticket = this.tickets.find((t) => t.id === id || t.ticketNumber === id);
    if (!ticket) throw new Error("Tiket tidak ditemukan.");
    ticket.status = status;
    return ticket;
  };
}

export const store = new StoreManager();

export function getStoreTickets() {
  return store.getTickets ? store.getTickets() : INITIAL_TICKETS;
}

export function createStoreTicket(data: {
  userName: string;
  userContact: string;
  category: DemoSupportTicket["category"];
  subject: string;
  description: string;
}) {
  if (store.createTicket) {
    return store.createTicket(data);
  }
  const num = Math.floor(1000 + Math.random() * 9000);
  const newTicket: DemoSupportTicket = {
    id: `tkt-${Date.now()}`,
    ticketNumber: `TKT-${num}`,
    userName: data.userName || "Pengguna RoomaKita",
    userContact: data.userContact || "Kontak Belum Terisi",
    category: data.category || "Lainnya",
    subject: data.subject || "Permintaan Bantuan CS Manusia",
    description: data.description,
    status: "OPEN",
    assignedToRole: "CS_SERVICE",
    assignedAdminName: "Anisa Permata (CS Service)",
    createdAt: new Date().toISOString(),
  };
  return newTicket;
}

export function updateStoreTicketStatus(id: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED") {
  if (store.updateTicketStatus) {
    return store.updateTicketStatus(id, status);
  }
  throw new Error("Tiket tidak ditemukan.");
}

