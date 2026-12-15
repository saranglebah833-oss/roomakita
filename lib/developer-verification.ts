import crypto from "node:crypto";
import {
  DOC_TYPES, INSPECTION_COMPONENTS, docProgress, inspectionBand, inspectionTotal,
  type DocProgress, type InspectionScores,
} from "@/lib/verification-rules";
import { getProjectById, setProjectVerified, type StoredProject } from "@/lib/developer-projects";

// Persistence verifikasi developer + inspeksi rumah, pola dual yang sama
// dengan lib/developer-projects.ts: DATABASE_URL -> Prisma, kosong ->
// in-memory global (hilang saat restart; production wajib DATABASE_URL).

export interface StoredDoc {
  id: string; docType: string; documentNumber: string | null;
  issuedAt: string | null; expiresAt: string | null; fileUrl: string | null;
  status: string; reviewNote: string | null;
  reviewedBy: string | null; reviewedAt: string | null; updatedAt: string;
}
export interface StoredVerification {
  id: string; developerCompany: string; createdBy: string;
  status: string; documents: StoredDoc[]; progress: DocProgress;
  createdAt: string; updatedAt: string;
}
export interface StoredInspection extends InspectionScores {
  id: string; projectId: string; projectName?: string; developerCompany?: string;
  inspector: string; totalScore: number; band: string; notes: string | null;
  inspectedAt: string; createdAt: string;
}

const MAX_FILE_CHARS = 2_800_000; // data URL ~2 MB file
const hasDb = () => Boolean(process.env.DATABASE_URL?.trim());
type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const optStr = (v: unknown) => str(v) || null;
const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

// --- validasi ---
export function validateDocInput(body: Body) {
  const errors: Record<string, string> = {};
  const docType = str(body.docType);
  if (!DOC_TYPES.includes(docType)) errors.docType = "Jenis dokumen tidak valid.";
  const fileUrl = optStr(body.fileUrl);
  if (!fileUrl) errors.fileUrl = "File dokumen wajib diunggah atau tempel URL dokumen.";
  else if (!(/^https?:\/\/\S+$/.test(fileUrl) && fileUrl.length <= 2048) &&
    !(/^data:(image\/(png|jpe?g|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/.test(fileUrl) &&
      fileUrl.length <= MAX_FILE_CHARS))
    errors.fileUrl = "File harus gambar/PDF maksimal 2 MB atau URL http(s).";
  const date = (key: string, label: string) => {
    const s = str(body[key]);
    if (!s) return null;
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) { errors[key] = `${label} tidak valid.`; return null; }
    return d.toISOString();
  };
  const issuedAt = date("issuedAt", "Tanggal terbit");
  const expiresAt = date("expiresAt", "Tanggal berlaku sampai");
  if (issuedAt && expiresAt && expiresAt < issuedAt)
    errors.expiresAt = "Tanggal berlaku sampai tidak boleh sebelum tanggal terbit.";
  const data = { docType, documentNumber: optStr(body.documentNumber), issuedAt, expiresAt, fileUrl };
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const, data };
}

export function validateInspectionInput(body: Body) {
  const errors: Record<string, string> = {};
  const projectId = str(body.projectId);
  if (!projectId) errors.projectId = "Proyek wajib dipilih.";
  const scores = {} as InspectionScores;
  for (const c of INSPECTION_COMPONENTS) {
    const n = body[c.key] === "" || body[c.key] == null ? NaN : Number(body[c.key]);
    if (!Number.isInteger(n) || n < 0 || n > 100)
      errors[c.key] = `Skor ${c.label} harus bilangan bulat 0-100.`;
    scores[c.key] = Number.isFinite(n) ? n : 0;
  }
  const data = { projectId, scores, notes: optStr(body.notes) };
  return Object.keys(errors).length ? { ok: false as const, errors } : { ok: true as const, data };
}

// --- in-memory store ---
const g = globalThis as typeof globalThis & {
  __roomakitaVerifications?: StoredVerification[];
  __roomakitaInspections?: StoredInspection[];
};
// Seed pitching Parahyangan (keputusan pemilik): 13 dokumen DISETUJUI +
// inspeksi hijau, supaya dashboard developer/admin/detail publik penuh.
const SEED_DOC_NUM: Record<string, string> = {
  KKPR: "KKPR-3206-2025-0147", PERSETUJUAN_LINGKUNGAN: "SPPL-3206-2025-0892",
  SITE_PLAN: "SP-3206-2025-0031", PEMATANGAN_TANAH: "PT-3206-2025-0218",
  PBG: "PBG-3206-2025-1104", SLF: "SLF-3206-2026-0076",
  PSU: "PSU-3206-2025-0455", SERTIFIKAT_TANAH: "SHM-3206-2024-11873",
  NIB: "NIB-9120004782156", IZIN_AIR: "IPA-3206-2025-0339",
  KTA: "KTA-REI-2025-6641", SK_KEMENKUM: "AHU-0048217.AH.01.01-2024",
  NPWP: "NPWP-96.418.275.4-425.000",
};
const seedVerif = (): StoredVerification => {
  const documents: StoredDoc[] = DOC_TYPES.map((docType) => ({
    id: `parahyangan-doc-${docType.toLowerCase()}`, docType,
    documentNumber: SEED_DOC_NUM[docType] ?? null,
    issuedAt: "2025-06-16T00:00:00.000Z", expiresAt: "2030-06-16T00:00:00.000Z",
    fileUrl: docType === "SITE_PLAN" ? "/parahyangan/siteplan.jpg" : "/parahyangan/brosur-tectona.jpg",
    status: "DISETUJUI", reviewNote: "Dokumen lengkap dan sesuai.",
    reviewedBy: "admin_demo", reviewedAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
  }));
  return { id: "parahyangan-verification", developerCompany: "PT Eco Property Indonesia",
    createdBy: "parahyangan_estate", status: "LOLOS", documents,
    progress: docProgress(documents),
    createdAt: "2026-12-15T00:00:00.000Z", updatedAt: "2026-12-15T00:00:00.000Z" };
};
const seedInsp = (): StoredInspection => {
  const scores = { dindingStruktur: 92, atapPlafon: 90, instalasiListrik: 94,
    instalasiAir: 91, pintuJendela: 89, drainase: 90 };
  const totalScore = inspectionTotal(scores);
  return { id: "parahyangan-inspection", projectId: "parahyangan-estate-sindanggalih",
    projectName: "Parahyangan Estate Sindanggalih", developerCompany: "PT Eco Property Indonesia",
    inspector: "admin_demo", ...scores, totalScore, band: inspectionBand(totalScore),
    notes: "Kondisi rumah contoh dan unit terpilih sangat baik: struktur kokoh, atap dan plafon rapi, instalasi listrik dan air berfungsi normal, pintu-jendela presisi, drainase kawasan lancar. Layak huni dan layak dipasarkan.",
    inspectedAt: "2026-12-14T00:00:00.000Z", createdAt: "2026-12-14T00:00:00.000Z" };
};
const memVerifs = () => (g.__roomakitaVerifications ??= [seedVerif()]);
const memInsps = () => (g.__roomakitaInspections ??= [seedInsp()]);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeVerif(v: any): StoredVerification {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const documents: StoredDoc[] = (v.documents ?? []).map((d: any) => ({
    ...d, issuedAt: iso(d.issuedAt), expiresAt: iso(d.expiresAt),
    reviewedAt: iso(d.reviewedAt), updatedAt: iso(d.updatedAt),
    verificationId: undefined, createdAt: undefined,
  }));
  const progress = docProgress(documents);
  return {
    id: v.id, developerCompany: v.developerCompany, createdBy: v.createdBy,
    status: progress.eligible ? "LOLOS" : "BELUM_LOLOS",
    documents, progress, createdAt: iso(v.createdAt)!, updatedAt: iso(v.updatedAt)!,
  };
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function serializeInsp(i: any): StoredInspection {
  return { ...i, inspectedAt: iso(i.inspectedAt)!, createdAt: iso(i.createdAt)!, updatedAt: undefined };
}

async function syncStatus(v: StoredVerification) {
  v.status = v.progress.eligible ? "LOLOS" : "BELUM_LOLOS";
  if (hasDb()) {
    const { prisma } = await import("@/lib/prisma");
    await prisma.developerVerification.update({ where: { id: v.id }, data: { status: v.status } });
  }
}

export async function getVerification(company: string): Promise<StoredVerification | null> {
  if (!hasDb()) {
    const v = memVerifs().find((x) => x.developerCompany === company);
    return v ? serializeVerif(v) : null;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.developerVerification.findUnique({
    where: { developerCompany: company }, include: { documents: true },
  });
  return row ? serializeVerif(row) : null;
}

export async function listVerifications(): Promise<StoredVerification[]> {
  if (!hasDb()) return memVerifs().map(serializeVerif);
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.developerVerification.findMany({
    include: { documents: true }, orderBy: { updatedAt: "desc" },
  });
  return rows.map(serializeVerif);
}

export async function submitDocument(
  company: string, createdBy: string,
  data: { docType: string; documentNumber: string | null; issuedAt: string | null; expiresAt: string | null; fileUrl: string | null }
): Promise<{ ok: true; verification: StoredVerification } | { ok: false; error: string }> {
  const existing = await getVerification(company);
  const prev = existing?.documents.find((d) => d.docType === data.docType);
  if (prev?.status === "DISETUJUI")
    return { ok: false, error: "Dokumen ini sudah disetujui dan tidak bisa diubah developer. Hubungi admin bila ada pembaruan." };
  const now = new Date().toISOString();
  if (!hasDb()) {
    let v = memVerifs().find((x) => x.developerCompany === company);
    if (!v) {
      v = { id: crypto.randomUUID(), developerCompany: company, createdBy, status: "BELUM_LOLOS",
        documents: [], progress: docProgress([]), createdAt: now, updatedAt: now };
      memVerifs().unshift(v);
    }
    const doc: StoredDoc = { id: prev?.id ?? crypto.randomUUID(), ...data, status: "MENUNGGU",
      reviewNote: null, reviewedBy: null, reviewedAt: null, updatedAt: now };
    v.documents = [...v.documents.filter((d) => d.docType !== data.docType), doc];
    v.updatedAt = now;
    const out = serializeVerif(v); v.status = out.status; v.progress = out.progress;
    return { ok: true, verification: out };
  }
  const { prisma } = await import("@/lib/prisma");
  const verif = await prisma.developerVerification.upsert({
    where: { developerCompany: company },
    create: { developerCompany: company, createdBy }, update: {},
  });
  await prisma.verificationDocument.upsert({
    where: { verificationId_docType: { verificationId: verif.id, docType: data.docType } },
    create: { verificationId: verif.id, ...data, status: "MENUNGGU" },
    update: { ...data, status: "MENUNGGU", reviewNote: null, reviewedBy: null, reviewedAt: null },
  });
  const out = (await getVerification(company))!;
  await syncStatus(out);
  return { ok: true, verification: out };
}

export async function reviewDocument(
  company: string, docType: string, approve: boolean, note: string | null, adminId: string
): Promise<{ ok: true; verification: StoredVerification } | { ok: false; error: string }> {
  const existing = await getVerification(company);
  if (!existing) return { ok: false, error: "Verifikasi perusahaan ini belum ada." };
  if (!existing.documents.some((d) => d.docType === docType))
    return { ok: false, error: "Dokumen belum dikirim developer." };
  const now = new Date().toISOString();
  const patch = { status: approve ? "DISETUJUI" : "DITOLAK", reviewNote: note, reviewedBy: adminId, reviewedAt: now };
  if (!hasDb()) {
    const v = memVerifs().find((x) => x.developerCompany === company)!;
    v.documents = v.documents.map((d) => d.docType === docType ? { ...d, ...patch, updatedAt: now } : d);
    v.updatedAt = now;
    const out = serializeVerif(v); v.status = out.status; v.progress = out.progress;
    return { ok: true, verification: out };
  }
  const { prisma } = await import("@/lib/prisma");
  await prisma.verificationDocument.update({
    where: { verificationId_docType: { verificationId: existing.id, docType } }, data: patch,
  });
  const out = (await getVerification(company))!;
  await syncStatus(out);
  return { ok: true, verification: out };
}

export async function listInspections(company: string | null): Promise<StoredInspection[]> {
  // company null = admin (semua); selain itu hanya proyek perusahaan itu.
  let rows: StoredInspection[];
  if (!hasDb()) rows = [...memInsps()];
  else {
    const { prisma } = await import("@/lib/prisma");
    rows = (await prisma.houseInspection.findMany({ orderBy: { inspectedAt: "desc" } })).map(serializeInsp);
  }
  const out: StoredInspection[] = [];
  for (const i of rows.sort((a, b) => b.inspectedAt.localeCompare(a.inspectedAt))) {
    const p = await getProjectById(i.projectId);
    if (company && p?.developerCompany !== company) continue;
    out.push({ ...i, projectName: p?.name, developerCompany: p?.developerCompany });
  }
  return out;
}

export async function createInspection(
  projectId: string, scores: InspectionScores, notes: string | null, inspector: string
): Promise<{ ok: true; inspection: StoredInspection } | { ok: false; error: string }> {
  const project = await getProjectById(projectId);
  if (!project) return { ok: false, error: "Proyek tidak ditemukan (hanya proyek dari API yang bisa diinspeksi)." };
  const totalScore = inspectionTotal(scores);
  const band = inspectionBand(totalScore);
  const now = new Date().toISOString();
  if (!hasDb()) {
    const insp: StoredInspection = { id: crypto.randomUUID(), projectId, inspector, ...scores,
      totalScore, band, notes, inspectedAt: now, createdAt: now,
      projectName: project.name, developerCompany: project.developerCompany };
    memInsps().unshift(insp);
    return { ok: true, inspection: insp };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.houseInspection.create({
    data: { projectId, inspector, ...scores, totalScore, band, notes },
  });
  return { ok: true, inspection: { ...serializeInsp(row), projectName: project.name, developerCompany: project.developerCompany } };
}

export interface ProjectEligibility {
  eligible: boolean; missing: string[];
  progress: DocProgress; latestInspection: StoredInspection | null;
}

export async function projectEligibility(project: StoredProject): Promise<ProjectEligibility> {
  const verif = await getVerification(project.developerCompany);
  const progress = verif?.progress ?? docProgress([]);
  const inspections = await listInspections(project.developerCompany);
  const latest = inspections.find((i) => i.projectId === project.id) ?? null;
  const missing = [...progress.missing];
  if (!latest) missing.push("Rumah belum diinspeksi admin.");
  else if (latest.band !== "HIJAU")
    missing.push(`Skor inspeksi terakhir ${latest.totalScore}% (${latest.band}), harus di atas 70% (HIJAU).`);
  return { eligible: missing.length === 0, missing, progress, latestInspection: latest };
}

export async function verifyProject(projectId: string, isVerified: boolean) {
  const project = await getProjectById(projectId);
  if (!project) return { ok: false as const, error: "Proyek tidak ditemukan.", missing: [] as string[] };
  if (isVerified) {
    const elig = await projectEligibility(project);
    if (!elig.eligible)
      return { ok: false as const, error: "Syarat verifikasi proyek belum lolos.", missing: elig.missing };
  }
  const updated = await setProjectVerified(projectId, isVerified);
  return { ok: true as const, project: updated! };
}
