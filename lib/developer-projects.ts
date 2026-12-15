import crypto from "node:crypto";
import { parahyanganProject, PARAHYANGAN_ID } from "@/lib/parahyangan-seed";

// Persistence proyek developer:
// - DATABASE_URL terisi  -> Prisma/PostgreSQL (model HousingProject + UnitType).
// - DATABASE_URL kosong   -> in-memory global store, pola yang sama dengan
//   auth users di lib/server-auth.ts, supaya demo tanpa DB tetap jalan dan
//   data tidak hilang saat refresh. Catatan jujur: data in-memory hilang
//   saat server restart/redeploy; production wajib pakai DATABASE_URL.

export interface UnitTypeInput {
  name: string; price: number; landArea: number; buildingArea: number;
  bedrooms: number; bathrooms: number; carport: number; floors: number;
  electricityVa: number | null; waterSource: string | null;
  totalStock: number; availableStock: number;
}
export interface ProjectInput {
  name: string; address: string; city: string; province: string | null;
  latitude: number | null; longitude: number | null; description: string | null;
  facilities: string[]; developmentStatus: string; certificateType: string;
  imbPbg: string | null; coverImage: string | null; galleryImages: string[];
  siteplanImage: string | null; bookingFee: number; paymentSchemes: string[];
  promo: string | null; unitTypes: UnitTypeInput[];
}
export interface StoredProject extends ProjectInput {
  id: string; developerCompany: string; createdBy: string;
  isVerified: boolean; createdAt: string; updatedAt: string;
  unitTypes: (UnitTypeInput & { id: string })[];
}

const CERTIFICATES = ["SHM", "HGB", "SHGB", "HPL", "AJB", "Girik", "Lainnya"];
const STATUSES = ["Siap Huni", "Dalam Pembangunan", "Tahap Pengembangan", "Pre-Launching"];
const SCHEMES = ["KPR", "CASH", "CASH_BERTAHAP"];
const MAX_IMAGE_CHARS = 2_800_000; // data URL ~2 MB file

type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optStr = (v: unknown) => str(v) || null;
const num = (v: unknown) => (v === "" || v == null ? NaN : Number(v));

function checkImage(v: unknown, label: string, errors: Record<string, string>): string | null {
  const s = str(v);
  if (!s) return null;
  if (/^https?:\/\/\S+$/.test(s) && s.length <= 2048) return s;
  if (/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= MAX_IMAGE_CHARS) return s;
  errors[label] = "Gambar harus URL http(s) atau file gambar (PNG/JPG/WebP) maksimal 2 MB.";
  return null;
}
function strList(v: unknown): string[] {
  const raw = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  return [...new Set(raw.map((x) => str(x)).filter(Boolean))].slice(0, 30);
}

export function validateProjectInput(body: Body):
  | { ok: true; data: ProjectInput }
  | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const req = (key: string, label: string) => {
    const s = str(body[key]);
    if (!s) errors[key] = `${label} wajib diisi.`;
    return s;
  };
  const latitude = body.latitude === "" || body.latitude == null ? null : num(body.latitude);
  const longitude = body.longitude === "" || body.longitude == null ? null : num(body.longitude);
  if (latitude !== null && !(latitude >= -90 && latitude <= 90)) errors.latitude = "Latitude harus antara -90 dan 90.";
  if (longitude !== null && !(longitude >= -180 && longitude <= 180)) errors.longitude = "Longitude harus antara -180 dan 180.";

  const certificateType = str(body.certificateType);
  if (!CERTIFICATES.includes(certificateType)) errors.certificateType = "Pilih jenis sertifikat (SHM/HGB/dll).";
  const developmentStatus = str(body.developmentStatus) || "Dalam Pembangunan";
  if (!STATUSES.includes(developmentStatus)) errors.developmentStatus = "Status pembangunan tidak valid.";
  const paymentSchemes = strList(body.paymentSchemes).filter((s) => SCHEMES.includes(s));
  if (!paymentSchemes.length) errors.paymentSchemes = "Pilih minimal satu skema pembayaran (KPR/Cash/Cash Bertahap).";
  const bookingFee = body.bookingFee === "" || body.bookingFee == null ? 0 : num(body.bookingFee);
  if (!(bookingFee >= 0)) errors.bookingFee = "Booking fee tidak boleh negatif.";

  const galleryRaw = Array.isArray(body.galleryImages) ? body.galleryImages : [];
  if (galleryRaw.length > 10) errors.galleryImages = "Galeri maksimal 10 foto.";
  const galleryImages = galleryRaw.map((g) => checkImage(g, "galleryImages", errors)).filter(Boolean) as string[];

  const unitsRaw = Array.isArray(body.unitTypes) ? (body.unitTypes as Body[]) : [];
  if (!unitsRaw.length) errors.unitTypes = "Minimal satu tipe rumah wajib diisi.";
  if (unitsRaw.length > 20) errors.unitTypes = "Maksimal 20 tipe rumah per proyek.";
  const unitTypes: UnitTypeInput[] = unitsRaw.map((u, i) => {
    const p = `unitTypes.${i}`;
    const int = (key: string, label: string, min: number) => {
      const n = num(u[key]);
      if (!Number.isInteger(n) || n < min) errors[`${p}.${key}`] = `${label} harus bilangan bulat minimal ${min}.`;
      return Number.isFinite(n) ? n : 0;
    };
    const price = num(u.price), landArea = num(u.landArea), buildingArea = num(u.buildingArea);
    if (!str(u.name)) errors[`${p}.name`] = "Nama tipe wajib diisi.";
    if (!(price > 0)) errors[`${p}.price`] = "Harga tipe harus lebih dari 0.";
    if (!(landArea > 0)) errors[`${p}.landArea`] = "Luas tanah (LT) harus lebih dari 0.";
    if (!(buildingArea > 0)) errors[`${p}.buildingArea`] = "Luas bangunan (LB) harus lebih dari 0.";
    const totalStock = int("totalStock", "Stok total", 0);
    const availableStock = int("availableStock", "Stok tersedia", 0);
    if (availableStock > totalStock) errors[`${p}.availableStock`] = "Stok tersedia tidak boleh melebihi stok total.";
    const electricityVa = u.electricityVa === "" || u.electricityVa == null ? null : int("electricityVa", "Listrik (VA)", 0);
    return {
      name: str(u.name), price, landArea, buildingArea,
      bedrooms: int("bedrooms", "Kamar tidur", 0), bathrooms: int("bathrooms", "Kamar mandi", 0),
      carport: int("carport", "Carport", 0), floors: int("floors", "Jumlah lantai", 1),
      electricityVa, waterSource: optStr(u.waterSource), totalStock, availableStock,
    };
  });

  const data: ProjectInput = {
    name: req("name", "Nama perumahan"), address: req("address", "Alamat"), city: req("city", "Kota"),
    province: optStr(body.province), latitude, longitude,
    description: optStr(body.description), facilities: strList(body.facilities),
    developmentStatus, certificateType, imbPbg: optStr(body.imbPbg),
    coverImage: checkImage(body.coverImage, "coverImage", errors), galleryImages,
    siteplanImage: checkImage(body.siteplanImage, "siteplanImage", errors),
    bookingFee, paymentSchemes, promo: optStr(body.promo), unitTypes,
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

// --- store ---
const g = globalThis as typeof globalThis & { __roomakitaProjects?: StoredProject[] };
const memory = () => {
  const store = (g.__roomakitaProjects ??= []);
  if (!store.some((p) => p.id === PARAHYANGAN_ID)) store.push(parahyanganProject());
  return store;
};
const hasDb = () => Boolean(process.env.DATABASE_URL?.trim());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serialize(p: any): StoredProject {
  return {
    ...p,
    bookingFee: Number(p.bookingFee),
    createdAt: new Date(p.createdAt).toISOString(),
    updatedAt: new Date(p.updatedAt).toISOString(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    unitTypes: p.unitTypes.map((u: any) => ({ ...u, price: Number(u.price), projectId: undefined })),
  };
}

export async function listProjects(company: string, isAdmin: boolean): Promise<StoredProject[]> {
  if (!hasDb()) {
    return memory().filter((p) => isAdmin || p.developerCompany === company)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.housingProject.findMany({
    where: isAdmin ? {} : { developerCompany: company },
    include: { unitTypes: true }, orderBy: { createdAt: "desc" },
  });
  return rows.map(serialize);
}

export async function createProject(
  data: ProjectInput, developerCompany: string, createdBy: string
): Promise<StoredProject> {
  if (!hasDb()) {
    const now = new Date().toISOString();
    const project: StoredProject = {
      ...data, id: crypto.randomUUID(), developerCompany, createdBy,
      isVerified: false, createdAt: now, updatedAt: now,
      unitTypes: data.unitTypes.map((u) => ({ ...u, id: crypto.randomUUID() })),
    };
    memory().unshift(project);
    return project;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.housingProject.create({
    data: { ...data, developerCompany, createdBy, unitTypes: { create: data.unitTypes } },
    include: { unitTypes: true },
  });
  return serialize(row);
}

export async function getProjectById(id: string): Promise<StoredProject | null> {
  if (!hasDb()) return memory().find((p) => p.id === id) ?? null;
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.housingProject.findUnique({ where: { id }, include: { unitTypes: true } });
  return row ? serialize(row) : null;
}

export async function setProjectVerified(id: string, isVerified: boolean): Promise<StoredProject | null> {
  if (!hasDb()) {
    const p = memory().find((x) => x.id === id);
    if (!p) return null;
    p.isVerified = isVerified;
    p.updatedAt = new Date().toISOString();
    return p;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.housingProject.update({
    where: { id }, data: { isVerified }, include: { unitTypes: true },
  }).catch(() => null);
  return row ? serialize(row) : null;
}

export async function listVerifiedProjects(): Promise<StoredProject[]> {
  const all = await listProjects("", true);
  return all.filter((p) => p.isVerified);
}

export async function updateProjectSiteplan(
  id: string, siteplanImage: string | null
): Promise<StoredProject | null> {
  if (!hasDb()) {
    const p = memory().find((x) => x.id === id);
    if (!p) return null;
    p.siteplanImage = siteplanImage;
    p.updatedAt = new Date().toISOString();
    return p;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.housingProject.update({
    where: { id }, data: { siteplanImage }, include: { unitTypes: true },
  }).catch(() => null);
  return row ? serialize(row) : null;
}

// Stok tipe mengikuti status unit: booking -1, reject bank +1.
export async function adjustUnitTypeStock(
  projectId: string, unitTypeId: string, delta: number
): Promise<void> {
  if (!hasDb()) {
    const p = memory().find((x) => x.id === projectId);
    const t = p?.unitTypes.find((u) => u.id === unitTypeId);
    if (t) t.availableStock = Math.max(0, Math.min(t.totalStock, t.availableStock + delta));
    return;
  }
  const { prisma } = await import("@/lib/prisma");
  const t = await prisma.unitType.findUnique({ where: { id: unitTypeId } });
  if (!t) return;
  const next = Math.max(0, Math.min(t.totalStock, t.availableStock + delta));
  await prisma.unitType.update({ where: { id: unitTypeId }, data: { availableStock: next } });
}
