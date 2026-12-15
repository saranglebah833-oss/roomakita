import crypto from "node:crypto";
import { getProjectById, adjustUnitTypeStock } from "@/lib/developer-projects";
import { getUnit, setUnitStatus, checkFileUrl } from "@/lib/units";

// Alur KPR: pilih unit -> booking (unit TERBOOKING, stok -1) ->
// berkas + pilih bank (MENUNGGU_BANK + notifikasi in-app admin bank) ->
// bank approve (unit TERJUAL) / reject (unit TERSEDIA lagi, stok +1).
// Persistence dual: DATABASE_URL -> Prisma, kosong -> in-memory global.

export const BANKS = [
  { id: "bank-demo-nusantara", name: "Bank Demo Nusantara" },
  { id: "bank-demo-sejahtera", name: "Bank Demo Sejahtera" },
];
export const KPR_DOCS = ["KTP", "KK", "NPWP", "SLIP_GAJI", "REKENING_KORAN"] as const;

export interface StoredKpr {
  id: string; memberId: string; memberName: string; memberEmail: string;
  projectId: string; projectName: string; unitId: string; unitCode: string;
  unitTypeName: string; bankId: string | null; bankName: string | null;
  status: string; reviewNote: string | null; sp3kUrl: string | null;
  documents: { docType: string; fileUrl: string }[];
  createdAt: string; updatedAt: string;
}
export interface StoredNotification {
  id: string; bankId: string | null; recipientRole: string; title: string;
  body: string; applicationId: string | null; isRead: boolean; createdAt: string;
}

type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const hasDb = () => Boolean(process.env.DATABASE_URL?.trim());
const nowIso = () => new Date().toISOString();
type Result<T> = { ok: true; data: T } | { ok: false; status: number; errors: Record<string, string> };

const g = globalThis as typeof globalThis & { __rkKpr?: StoredKpr[]; __rkNotif?: StoredNotification[] };
const memKpr = () => (g.__rkKpr ??= []);
const memNotif = () => (g.__rkNotif ??= []);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const serialize = (a: any): StoredKpr => ({
  ...a, bank: undefined,
  documents: (a.documents ?? []).map((d: { docType: string; fileUrl: string }) => ({ docType: d.docType, fileUrl: d.fileUrl })),
  createdAt: new Date(a.createdAt).toISOString(), updatedAt: new Date(a.updatedAt).toISOString(),
});

export async function listKpr(filter: { memberId?: string; bankId?: string }): Promise<StoredKpr[]> {
  if (!hasDb()) return memKpr().filter((a) =>
    (!filter.memberId || a.memberId === filter.memberId) &&
    (!filter.bankId || a.bankId === filter.bankId));
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.kprApplication.findMany({
    where: { memberId: filter.memberId, bankId: filter.bankId },
    include: { documents: true }, orderBy: { createdAt: "desc" },
  });
  return rows.map(serialize);
}
async function getKpr(id: string): Promise<StoredKpr | null> {
  if (!hasDb()) return memKpr().find((a) => a.id === id) ?? null;
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.kprApplication.findUnique({ where: { id }, include: { documents: true } });
  return row ? serialize(row) : null;
}
async function saveKpr(app: StoredKpr): Promise<StoredKpr> {
  app.updatedAt = nowIso();
  if (!hasDb()) return app; // objek memory yang sama
  const { prisma } = await import("@/lib/prisma");
  if (app.bankId) await prisma.bank.upsert({
    where: { id: app.bankId }, update: { name: app.bankName ?? app.bankId },
    create: { id: app.bankId, name: app.bankName ?? app.bankId },
  });
  const { documents, ...rest } = app;
  const row = await prisma.kprApplication.update({
    where: { id: app.id },
    // sp3kUrl: kolom baru, client Prisma lokal bisa belum ter-generate ulang.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: {
      status: rest.status, bankId: rest.bankId, bankName: rest.bankName,
      reviewNote: rest.reviewNote, sp3kUrl: rest.sp3kUrl,
      documents: { deleteMany: {}, create: documents },
    } as any,
    include: { documents: true },
  });
  return serialize(row);
}

export async function bookUnit(
  unitId: string, member: { id: string; name: string; email: string }
): Promise<Result<StoredKpr>> {
  const unit = await getUnit(unitId);
  if (!unit) return { ok: false, status: 404, errors: { unitId: "Unit tidak ditemukan." } };
  const project = await getProjectById(unit.projectId);
  if (!project || !project.isVerified)
    return { ok: false, status: 400, errors: { unitId: "Perumahan unit ini belum terverifikasi." } };
  if (unit.status !== "TERSEDIA")
    return { ok: false, status: 409, errors: { unitId: `Unit ${unit.code} sudah ${unit.status.toLowerCase().replace("_", " ")} dan tidak bisa dibooking.` } };
  const active = (await listKpr({})).some((a) => a.unitId === unitId && ["BOOKING", "MENUNGGU_BANK", "DISETUJUI"].includes(a.status));
  if (active) return { ok: false, status: 409, errors: { unitId: `Unit ${unit.code} sudah dibooking member lain.` } };

  await setUnitStatus(unitId, "TERBOOKING");
  await adjustUnitTypeStock(unit.projectId, unit.unitTypeId, -1);
  const base = {
    memberId: member.id, memberName: member.name, memberEmail: member.email,
    projectId: project.id, projectName: project.name, unitId, unitCode: unit.code,
    unitTypeName: unit.unitTypeName, bankId: null, bankName: null,
    status: "BOOKING", reviewNote: null, sp3kUrl: null, documents: [] as { docType: string; fileUrl: string }[],
  };
  if (!hasDb()) {
    const app: StoredKpr = { ...base, id: crypto.randomUUID(), createdAt: nowIso(), updatedAt: nowIso() };
    memKpr().unshift(app);
    return { ok: true, data: app };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.kprApplication.create({
    data: { ...base, documents: { create: base.documents } }, include: { documents: true },
  });
  return { ok: true, data: serialize(row) };
}

export async function submitKpr(body: Body, memberId: string): Promise<Result<StoredKpr>> {
  const app = await getKpr(str(body.id));
  if (!app || app.memberId !== memberId)
    return { ok: false, status: 404, errors: { id: "Pengajuan tidak ditemukan." } };
  if (app.status !== "BOOKING")
    return { ok: false, status: 409, errors: { id: "Pengajuan ini sudah dikirim ke bank." } };
  const errors: Record<string, string> = {};
  const bank = BANKS.find((b) => b.id === str(body.bankId));
  if (!bank) errors.bankId = "Pilih bank tujuan pengajuan KPR.";
  const docsRaw = Array.isArray(body.documents) ? (body.documents as Body[]) : [];
  const documents: { docType: string; fileUrl: string }[] = [];
  for (const d of docsRaw) {
    const docType = str(d.docType).toUpperCase();
    if (![...KPR_DOCS, "PENDUKUNG"].includes(docType)) { errors.documents = `Jenis berkas tidak valid: ${docType || "(kosong)"}.`; continue; }
    const fileUrl = checkFileUrl(d.fileUrl, `documents.${docType}`, errors);
    if (fileUrl) documents.push({ docType, fileUrl });
  }
  for (const required of KPR_DOCS) {
    if (!documents.some((d) => d.docType === required))
      errors[`documents.${required}`] = `Berkas ${required.replace("_", " ")} wajib diunggah.`;
  }
  if (Object.keys(errors).length || !bank) return { ok: false, status: 400, errors };

  app.bankId = bank.id; app.bankName = bank.name;
  app.documents = documents; app.status = "MENUNGGU_BANK";
  const saved = await saveKpr(app);
  await setUnitStatus(app.unitId, "PROSES_BANK");
  await notifyBank(bank.id, saved);
  return { ok: true, data: saved };
}

async function notifyBank(bankId: string, app: StoredKpr) {
  const n = {
    bankId, recipientRole: "BANK",
    title: "Pengajuan KPR baru",
    body: `${app.memberName} mengajukan KPR unit ${app.unitCode} (${app.unitTypeName}) di ${app.projectName}.`,
    applicationId: app.id, isRead: false,
  };
  if (!hasDb()) {
    memNotif().unshift({ ...n, id: crypto.randomUUID(), createdAt: nowIso() });
    return;
  }
  const { prisma } = await import("@/lib/prisma");
  await prisma.bank.upsert({ where: { id: bankId }, update: {}, create: { id: bankId, name: app.bankName ?? bankId } });
  await prisma.appNotification.create({ data: n });
}

export async function reviewKpr(
  body: Body, bankId: string, reviewerId: string
): Promise<Result<StoredKpr>> {
  const app = await getKpr(str(body.id));
  if (!app || app.bankId !== bankId)
    return { ok: false, status: 404, errors: { id: "Pengajuan tidak ditemukan untuk bank Anda." } };
  const action = str(body.action).toUpperCase();
  if (action === "UPLOAD_SP3K") {
    if (app.status !== "DISETUJUI")
      return { ok: false, status: 409, errors: { id: "SP3K hanya bisa diunggah untuk pengajuan yang disetujui." } };
    const errors: Record<string, string> = {};
    const sp3kUrl = checkFileUrl(body.sp3kUrl, "sp3kUrl", errors);
    if (!sp3kUrl) return { ok: false, status: 400, errors: errors.sp3kUrl ? errors : { sp3kUrl: "File SP3K wajib diunggah." } };
    app.sp3kUrl = sp3kUrl;
    return { ok: true, data: await saveKpr(app) };
  }
  if (app.status !== "MENUNGGU_BANK")
    return { ok: false, status: 409, errors: { id: "Pengajuan ini sudah diproses." } };
  const note = str(body.reviewNote);
  if (!["APPROVE", "REJECT"].includes(action))
    return { ok: false, status: 400, errors: { action: "Pilih Approve atau Reject." } };
  if (action === "REJECT" && !note)
    return { ok: false, status: 400, errors: { reviewNote: "Alasan penolakan wajib diisi." } };
  const unit = await getUnit(app.unitId);
  app.status = action === "APPROVE" ? "DISETUJUI" : "DITOLAK";
  app.reviewNote = note || null;
  const saved = await saveKpr(app);
  if (unit) {
    if (action === "APPROVE") await setUnitStatus(unit.id, "TERJUAL");
    else {
      await setUnitStatus(unit.id, "TERSEDIA");
      await adjustUnitTypeStock(unit.projectId, unit.unitTypeId, +1);
    }
  }
  void reviewerId;
  return { ok: true, data: saved };
}

export async function listNotifications(bankId: string): Promise<StoredNotification[]> {
  if (!hasDb()) return memNotif().filter((n) => n.bankId === bankId);
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.appNotification.findMany({ where: { bankId }, orderBy: { createdAt: "desc" } });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}
export async function markNotificationRead(id: string, bankId: string): Promise<boolean> {
  if (!hasDb()) {
    const n = memNotif().find((x) => x.id === id && x.bankId === bankId);
    if (!n) return false;
    n.isRead = true;
    return true;
  }
  const { prisma } = await import("@/lib/prisma");
  const res = await prisma.appNotification.updateMany({ where: { id, bankId }, data: { isRead: true } });
  return res.count > 0;
}
