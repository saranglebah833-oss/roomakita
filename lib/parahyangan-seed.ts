// Seed permanen Parahyangan Estate Sindanggalih (data PDF stok 93 unit +
// brosur harga Tectona/Aruna dari arik; Agathis harga promo lama Rp495jt).
// Ditulis di kode supaya awet redeploy pada mode in-memory; bila
// DATABASE_URL terisi, seed ini tidak dipakai (data wajib masuk DB).
// Keputusan pemilik 2026-12-15: bypass syarat verifikasi khusus Parahyangan.
import type { StoredProject } from "@/lib/developer-projects";
import type { StoredUnit, UnitStatus } from "@/lib/units";

export const PARAHYANGAN_ID = "parahyangan-estate-sindanggalih";
const NOW = "2026-12-15T00:00:00.000Z";
const type = (id: string, name: string, price: number, landArea: number, buildingArea: number,
  bedrooms: number, bathrooms: number, floors: number, totalStock: number, availableStock: number) =>
  ({ id, name, price, landArea, buildingArea, bedrooms, bathrooms, carport: 1, floors,
     electricityVa: 2200, waterSource: "Air bersih 24 jam", totalStock, availableStock });

export const parahyanganProject = (): StoredProject => ({
  id: PARAHYANGAN_ID, name: "Parahyangan Estate Sindanggalih",
  developerCompany: "PT Eco Property Indonesia", createdBy: "parahyangan_estate",
  address: "Jl. Noenoeng Tisnasaputra, Kahuripan, Kec. Tawang",
  city: "Kota Tasikmalaya", province: "Jawa Barat", latitude: -7.3274, longitude: 108.2207,
  description: "Parahyangan Estate Sindanggalih adalah perumahan smart home eco living di Kahuripan, Tawang, Kota Tasikmalaya. Kawasan one gate system dengan CCTV dan smart doorlock di setiap unit, air bersih 24 jam, dan masjid kawasan 100 m². Lokasi strategis dekat UNSIL (sekitar 5 menit), SMKN 2 Tasikmalaya, Universitas Muhammadiyah Tasikmalaya, Al-Azhar, dan Asia Plaza. Tiga pilihan tipe: Tectona 75/84 dua lantai dengan solar panel hybrid, Agathis 50/66, dan Aruna 42/60 mezzanine. Total 93 unit Blok A–E, status unit transparan di siteplan.",
  facilities: ["Masjid 100 m²", "One Gate System", "CCTV", "Smart Doorlock", "Air Bersih 24 Jam", "Solar Panel Hybrid (Tectona)", "Dekat UNSIL", "Dekat Asia Plaza"],
  developmentStatus: "Dalam Pembangunan", certificateType: "SHM", imbPbg: "PBG terbit",
  coverImage: "/parahyangan/cover-tectona.jpg",
  galleryImages: ["/parahyangan/cover-tectona.jpg", "/parahyangan/fasad-aruna.jpg",
    "/parahyangan/siteplan.jpg", "/parahyangan/denah-tectona-1.jpg",
    "/parahyangan/denah-tectona-2.jpg", "/parahyangan/denah-aruna.jpg",
    "/parahyangan/brosur-tectona.jpg", "/parahyangan/brosur-aruna.jpg"],
  siteplanImage: "/parahyangan/siteplan.jpg", bookingFee: 500000,
  paymentSchemes: ["KPR", "CASH", "CASH_BERTAHAP"],
  promo: null,
  isVerified: true, createdAt: NOW, updatedAt: NOW,
  unitTypes: [
    type("parahyangan-tectona", "Tectona 75/84", 995000000, 84, 75, 3, 2, 2, 11, 8),
    type("parahyangan-agathis", "Agathis 50/66", 495000000, 66, 50, 2, 2, 1, 36, 10),
    type("parahyangan-aruna", "Aruna 42/60 Mezzanine", 435000000, 60, 42, 2, 1, 1, 46, 28),
  ],
});

// kode:tipe(T/G/R):statusPDF(S/B/P/A/J/C):LTtotal — dari tabel PDF 93 unit.
const RAW =
  "A1:T:S:84,A2:T:S:84,A3:T:S:84,A4:T:S:84,A5:T:S:84,A6:T:S:84,A7:T:C:84,A8:T:S:84,A9:T:J:84,A10:T:S:84,A11:T:A:84,B1:G:J:101,B2:G:A:102,B3:G:J:103,B4:G:A:80,B5:G:J:77,B6:G:A:78,B7:G:J:82,B8:G:A:72,B9:G:J:72,B10:G:A:94,B11:" +
  "G:J:72,B12:G:J:72,B13:G:J:72,B14:G:J:72,B15:G:A:72,B16:G:A:72,C1:G:B:66,C2:G:S:66,C3:G:J:66,C4:G:S:66,C5:G:S:66,C6:G:J:66,C7:G:A:74,C8:R:A:60,C9:R:S:60,C10:R:A:61,C11:R:B:61,C12:R:C:66,C13:G:B:66,C14:G:S:66,C15:G:S:66,C1" +
  "6:G:S:66,C17:G:B:94,C18:R:A:66,C19:G:S:66,C20:G:S:66,C21:G:S:66,C22:G:S:66,C23:G:B:94,C24:R:S:64,C25:R:S:61,C26:R:S:63,C27:R:S:65,C28:R:S:68,C29:R:S:70,C30:R:S:65,C31:R:B:66,C32:G:J:108,D1:R:A:70,D2:R:S:64,D3:R:S:60,D4:R" +
  ":S:66,D5:R:S:60,D6:R:S:61,D7:R:S:60,D8:R:S:63,D9:R:S:60,D10:R:B:86,D11:R:S:61,D12:R:S:61,D13:R:S:61,D14:R:A:78,E1:R:P:70,E2:R:P:67,E3:R:S:67,E4:R:S:66,E5:R:S:65,E6:R:A:64,E7:G:A:78,E8:G:B:79,E9:R:A:65,E10:R:B:66,E11:R:S:" +
  "68,E12:R:S:70,E13:R:S:71,E14:R:S:67,E15:R:S:68,E16:R:S:69,E17:R:B:70,E18:R:A:72,E19:R:A:73,E20:R:B:71";
const TYPES = { T: ["parahyangan-tectona", "Tectona 75/84"], G: ["parahyangan-agathis", "Agathis 50/66"],
  R: ["parahyangan-aruna", "Aruna 42/60 Mezzanine"] } as const;
const STATUS: Record<string, [UnitStatus, string]> = {
  S: ["TERSEDIA", "TERSEDIA"], B: ["TERBOOKING", "BOOKING"], P: ["TERJUAL", "SP3K"],
  A: ["TERJUAL", "AKAD"], J: ["TERJUAL", "TERJUAL"], C: ["TERJUAL", "RUMAH CONTOH"],
};

export const parahyanganUnits = (): StoredUnit[] => RAW.split(",").map((row) => {
  const [code, t, s, lt] = row.split(":");
  const [unitTypeId, unitTypeName] = TYPES[t as keyof typeof TYPES];
  const [status, pdfStatus] = STATUS[s];
  return {
    id: `parahyangan-unit-${code.toLowerCase()}`, projectId: PARAHYANGAN_ID,
    unitTypeId, unitTypeName, code, status, priceOverride: null,
    description: `Status data developer: ${pdfStatus}. Luas tanah total ${lt} m².${code === "A7" ? " Rumah contoh lama (R. C. LAMA)." : ""}`,
    denahImages: t === "T" ? ["/parahyangan/denah-tectona-1.jpg", "/parahyangan/denah-tectona-2.jpg"]
      : t === "R" ? ["/parahyangan/denah-aruna.jpg"] : ["/parahyangan/brosur-aruna.jpg"],
    photoImages: t === "T" ? ["/parahyangan/cover-tectona.jpg", "/parahyangan/brosur-tectona.jpg"]
      : t === "R" ? ["/parahyangan/fasad-aruna.jpg", "/parahyangan/brosur-aruna.jpg"]
      : ["/parahyangan/fasad-aruna.jpg", "/parahyangan/cover-tectona.jpg"],
    createdAt: NOW, updatedAt: NOW,
  };
});
