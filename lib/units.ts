import crypto from "node:crypto";
import { getProjectById } from "@/lib/developer-projects";
import { parahyanganUnits, PARAHYANGAN_ID } from "@/lib/parahyangan-seed";

// Unit/kavling individual per proyek (siteplan tanpa drawing):
// developer upload foto siteplan + daftar kode unit; status berubah
// by system saat booking/KPR, bukan diubah manual developer.
// Persistence dual: DATABASE_URL -> Prisma, kosong -> in-memory global.

export type UnitStatus = "TERSEDIA" | "TERBOOKING" | "PROSES_BANK" | "SP3K" | "AKAD" | "TERJUAL" | "RUMAH_CONTOH";

export interface StoredUnit {
  id: string; projectId: string; unitTypeId: string; unitTypeName: string;
  code: string; status: UnitStatus; priceOverride: number | null;
  description: string | null; denahImages: string[]; photoImages: string[];
  createdAt: string; updatedAt: string;
}

const MAX_IMAGE_CHARS = 2_800_000;
type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function checkImageList(v: unknown, label: string, errors: Record<string, string>, max = 10): string[] {
  const raw = Array.isArray(v) ? v : v ? [v] : [];
  if (raw.length > max) errors[label] = `Maksimal ${max} gambar.`;
  const out: string[] = [];
  for (const item of raw) {
    const s = str(item);
    if (!s) continue;
    if ((/^https?:\/\/\S+$/.test(s) && s.length <= 2048) ||
        (/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= MAX_IMAGE_CHARS)) out.push(s);
    else errors[label] = "Gambar harus URL http(s) atau file PNG/JPG/WebP maksimal 2 MB.";
  }
  return out;
}
export function checkFileUrl(v: unknown, label: string, errors: Record<string, string>): string | null {
  const s = str(v);
  if (!s) return null;
  if ((/^https?:\/\/\S+$/.test(s) && s.length <= 2048) ||
      (/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= MAX_IMAGE_CHARS)) return s;
  errors[label] = "File harus URL http(s) atau gambar/PDF maksimal 2 MB.";
  return null;
}

const g = globalThis as typeof globalThis & { __roomakitaUnits?: StoredUnit[] };
const memory = () => {
  const store = (g.__roomakitaUnits ??= []);
  if (!store.some((u) => u.projectId === PARAHYANGAN_ID)) store.push(...parahyanganUnits());
  return store;
};
const hasDb = () => Boolean(process.env.DATABASE_URL?.trim());

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const serialize = (u: any): StoredUnit => ({
  ...u,
  priceOverride: u.priceOverride == null ? null : Number(u.priceOverride),
  createdAt: new Date(u.createdAt).toISOString(),
  updatedAt: new Date(u.updatedAt).toISOString(),
});

export async function listUnits(projectId?: string): Promise<StoredUnit[]> {
  if (!hasDb()) {
    return memory().filter((u) => !projectId || u.projectId === projectId)
      .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
  }
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.projectUnit.findMany({
    where: projectId ? { projectId } : {}, orderBy: { code: "asc" },
  });
  return rows.map(serialize);
}

export async function getUnit(id: string): Promise<StoredUnit | null> {
  if (!hasDb()) return memory().find((u) => u.id === id) ?? null;
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.projectUnit.findUnique({ where: { id } });
  return row ? serialize(row) : null;
}

export async function setUnitStatus(id: string, status: UnitStatus): Promise<StoredUnit | null> {
  if (!hasDb()) {
    const u = memory().find((x) => x.id === id);
    if (!u) return null;
    u.status = status;
    u.updatedAt = new Date().toISOString();
    return u;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.projectUnit.update({ where: { id }, data: { status } }).catch(() => null);
  return row ? serialize(row) : null;
}

export async function createUnits(
  body: Body, company: string, isAdmin: boolean
): Promise<{ ok: true; units: StoredUnit[] } | { ok: false; status: number; errors: Record<string, string> }> {
  const errors: Record<string, string> = {};
  const projectId = str(body.projectId);
  const unitTypeId = str(body.unitTypeId);
  if (!projectId) errors.projectId = "Pilih perumahan terlebih dahulu.";
  if (!unitTypeId) errors.unitTypeId = "Pilih jenis/kategori rumah.";
  const project = projectId ? await getProjectById(projectId) : null;
  if (projectId && !project) errors.projectId = "Perumahan tidak ditemukan.";
  if (project && !isAdmin && project.developerCompany !== company)
    return { ok: false, status: 403, errors: { projectId: "Perumahan ini bukan milik perusahaan Anda." } };
  const type = project?.unitTypes.find((t) => t.id === unitTypeId);
  if (project && unitTypeId && !type) errors.unitTypeId = "Jenis rumah tidak ada di perumahan ini.";

  let codes: string[] = [];
  const single = str(body.code).toUpperCase();
  if (single) codes = [single];
  else {
    const prefix = str(body.codePrefix).toUpperCase();
    const from = Number(body.codeFrom), to = Number(body.codeTo);
    if (!prefix || !Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from || to - from > 199)
      errors.code = "Isi kode unit, atau rentang massal (prefix + nomor dari-sampai, maks 200 unit).";
    else codes = Array.from({ length: to - from + 1 }, (_, i) => `${prefix}${from + i}`);
  }
  if (codes.some((c) => !/^[A-Z0-9-]{1,20}$/.test(c))) errors.code = "Kode unit hanya huruf, angka, dan tanda hubung (maks 20 karakter).";
  const priceOverride = body.priceOverride === "" || body.priceOverride == null ? null : Number(body.priceOverride);
  if (priceOverride !== null && !(priceOverride > 0)) errors.priceOverride = "Harga override harus lebih dari 0.";
  const denahImages = checkImageList(body.denahImages, "denahImages", errors);
  const photoImages = checkImageList(body.photoImages, "photoImages", errors);
  if (Object.keys(errors).length || !project || !type) return { ok: false, status: 400, errors };

  const existing = new Set((await listUnits(projectId)).map((u) => u.code));
  const dup = codes.filter((c) => existing.has(c));
  if (dup.length) return { ok: false, status: 409, errors: { code: `Kode unit sudah ada: ${dup.slice(0, 10).join(", ")}.` } };

  const base = {
    projectId, unitTypeId, unitTypeName: type.name, status: "TERSEDIA" as UnitStatus,
    priceOverride, description: str(body.description) || null, denahImages, photoImages,
  };
  if (!hasDb()) {
    const now = new Date().toISOString();
    const units = codes.map((code) => ({ ...base, id: crypto.randomUUID(), code, createdAt: now, updatedAt: now }));
    memory().push(...units);
    return { ok: true, units };
  }
  const { prisma } = await import("@/lib/prisma");
  const units: StoredUnit[] = [];
  for (const code of codes) {
    units.push(serialize(await prisma.projectUnit.create({ data: { ...base, code } })));
  }
  return { ok: true, units };
}
