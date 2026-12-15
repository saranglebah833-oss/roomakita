import crypto from "node:crypto";
import { getProjectById } from "@/lib/developer-projects";
import { checkImageList } from "@/lib/units";

// Konten putaran 3: video preview, banner booster, event gathering/training.
// Persistence dual: DATABASE_URL -> Prisma, kosong -> in-memory global.

type Body = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const hasDb = () => Boolean(process.env.DATABASE_URL?.trim());
const nowIso = () => new Date().toISOString();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const dates = (r: any) => ({
  ...r,
  createdAt: new Date(r.createdAt).toISOString(),
  updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : undefined,
  startDate: r.startDate ? new Date(r.startDate).toISOString() : undefined,
  endDate: r.endDate ? new Date(r.endDate).toISOString() : undefined,
  startsAt: r.startsAt ? new Date(r.startsAt).toISOString() : undefined,
  endsAt: r.endsAt ? new Date(r.endsAt).toISOString() : undefined,
});

export interface StoredVideo { id: string; projectId: string; projectName: string; title: string; videoUrl: string; thumbnailUrl: string | null; createdBy: string; createdAt: string }
export interface StoredBanner { id: string; projectId: string; projectName: string; developerCompany: string; headline: string; imageUrl: string; ctaLabel: string; startDate: string; endDate: string; status: string; reviewNote: string | null; createdAt: string; updatedAt: string }
export interface StoredEvent { id: string; title: string; type: string; startsAt: string; endsAt: string | null; location: string; quota: number; description: string | null; projectId: string | null; projectName: string | null; organizerRole: string; organizerName: string; organizerId: string; status: string; reviewNote: string | null; rsvpCount: number; createdAt: string; updatedAt: string }

const g = globalThis as typeof globalThis & {
  __rkVideos?: StoredVideo[]; __rkBanners?: StoredBanner[];
  __rkEvents?: StoredEvent[]; __rkRsvps?: { eventId: string; memberId: string }[];
};
const memVideos = () => (g.__rkVideos ??= []);
// Seed auto-approve Parahyangan (keputusan pemilik): banner aktif + open house.
const memBanners = () => (g.__rkBanners ??= [{
  id: "parahyangan-banner", projectId: "parahyangan-estate-sindanggalih",
  projectName: "Parahyangan Estate Sindanggalih", developerCompany: "PT Eco Property Indonesia",
  headline: "Parahyangan Estate Sindanggalih — Tasikmalaya",
  imageUrl: "/parahyangan/brosur-tectona.jpg", ctaLabel: "Lihat Perumahan",
  startDate: "2026-12-01T00:00:00.000Z", endDate: "2027-12-31T00:00:00.000Z",
  status: "DISETUJUI", reviewNote: null,
  createdAt: "2026-12-16T00:00:00.000Z", updatedAt: "2026-12-16T00:00:00.000Z",
}]);
const memEvents = () => (g.__rkEvents ??= [{
  id: "parahyangan-open-house", title: "Open House Parahyangan Estate Sindanggalih",
  type: "Open House", startsAt: "2026-12-20T09:00:00+07:00", endsAt: "2026-12-20T16:00:00+07:00",
  location: "Jl. Noenoeng Tisnasaputra, Kahuripan, Kec. Tawang, Kota Tasikmalaya", quota: 50,
  description: "Lihat langsung tipe Tectona, Agathis, dan Aruna mezzanine.",
  projectId: "parahyangan-estate-sindanggalih", projectName: "Parahyangan Estate Sindanggalih",
  organizerRole: "DEVELOPER", organizerName: "PT Eco Property Indonesia", organizerId: "parahyangan_estate",
  status: "DISETUJUI", reviewNote: null, rsvpCount: 0,
  createdAt: "2026-12-16T00:00:00.000Z", updatedAt: "2026-12-16T00:00:00.000Z",
}]);
const memRsvps = () => (g.__rkRsvps ??= []);

async function ownProject(body: Body, company: string, isAdmin: boolean, required = true) {
  const projectId = str(body.projectId);
  if (!projectId) return required ? { error: { projectId: "Pilih perumahan terlebih dahulu." } } : { project: null };
  const project = await getProjectById(projectId);
  if (!project) return { error: { projectId: "Perumahan tidak ditemukan." } };
  if (!isAdmin && project.developerCompany !== company)
    return { error: { projectId: "Perumahan ini bukan milik perusahaan Anda." }, status: 403 };
  return { project };
}
type Result<T> = { ok: true; data: T } | { ok: false; status: number; errors: Record<string, string> };

// --- Video preview ---
export async function listVideos(projectId?: string, company?: string): Promise<StoredVideo[]> {
  if (!hasDb()) return memVideos().filter((v) => !projectId || v.projectId === projectId);
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.projectVideo.findMany({
    where: projectId ? { projectId } : {}, include: { project: { select: { name: true, developerCompany: true } } },
    orderBy: { createdAt: "desc" },
  });
  return rows.filter((r) => !company || r.project.developerCompany === company)
    .map((r) => dates({ ...r, projectName: r.project.name, project: undefined }));
}
export async function createVideo(body: Body, company: string, createdBy: string, isAdmin: boolean): Promise<Result<StoredVideo>> {
  const errors: Record<string, string> = {};
  const own = await ownProject(body, company, isAdmin);
  if ("error" in own) Object.assign(errors, own.error);
  const title = str(body.title), videoUrl = str(body.videoUrl);
  if (!title) errors.title = "Judul video wajib diisi.";
  if (!/^https?:\/\/\S+$/.test(videoUrl) || !/(youtube\.com|youtu\.be|\.mp4(\?|$))/i.test(videoUrl))
    errors.videoUrl = "URL video harus YouTube atau file MP4 (https).";
  const thumbs = checkImageList(body.thumbnailUrl ? [body.thumbnailUrl] : [], "thumbnailUrl", errors, 1);
  if (Object.keys(errors).length || !("project" in own) || !own.project)
    return { ok: false, status: ("status" in own && own.status) || 400, errors };
  const base = { projectId: own.project.id, title, videoUrl, thumbnailUrl: thumbs[0] ?? null, createdBy };
  if (!hasDb()) {
    const v: StoredVideo = { ...base, id: crypto.randomUUID(), projectName: own.project.name, createdAt: nowIso() };
    memVideos().unshift(v);
    return { ok: true, data: v };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.projectVideo.create({ data: base });
  return { ok: true, data: dates({ ...row, projectName: own.project.name }) };
}

// --- Banner booster ---
export async function listBanners(filter: { company?: string; activeOnly?: boolean } = {}): Promise<StoredBanner[]> {
  const now = new Date();
  const active = (b: StoredBanner) => b.status === "DISETUJUI" && new Date(b.startDate) <= now && new Date(b.endDate) >= now;
  if (!hasDb()) return memBanners().filter((b) => (!filter.company || b.developerCompany === filter.company) && (!filter.activeOnly || active(b)));
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.bannerRequest.findMany({
    where: filter.company ? { developerCompany: filter.company } : {},
    include: { project: { select: { name: true } } }, orderBy: { createdAt: "desc" },
  });
  const all = rows.map((r) => dates({ ...r, projectName: r.project.name, project: undefined })) as StoredBanner[];
  return filter.activeOnly ? all.filter(active) : all;
}
export async function createBanner(body: Body, company: string, isAdmin: boolean): Promise<Result<StoredBanner>> {
  const errors: Record<string, string> = {};
  const own = await ownProject(body, company, isAdmin);
  if ("error" in own) Object.assign(errors, own.error);
  const headline = str(body.headline);
  if (!headline) errors.headline = "Headline banner wajib diisi.";
  const images = checkImageList(body.imageUrl ? [body.imageUrl] : [], "imageUrl", errors, 1);
  if (!images.length && !errors.imageUrl) errors.imageUrl = "Gambar banner wajib diisi.";
  const startDate = new Date(str(body.startDate)), endDate = new Date(str(body.endDate));
  if (isNaN(startDate.getTime())) errors.startDate = "Tanggal mulai tayang tidak valid.";
  if (isNaN(endDate.getTime()) || endDate < startDate) errors.endDate = "Tanggal selesai harus setelah tanggal mulai.";
  if (Object.keys(errors).length || !("project" in own) || !own.project)
    return { ok: false, status: ("status" in own && own.status) || 400, errors };
  const base = {
    projectId: own.project.id, developerCompany: own.project.developerCompany, headline,
    imageUrl: images[0], ctaLabel: str(body.ctaLabel) || "Lihat Proyek",
    startDate: startDate.toISOString(), endDate: endDate.toISOString(),
    status: "MENUNGGU", reviewNote: null,
  };
  if (!hasDb()) {
    const b: StoredBanner = { ...base, id: crypto.randomUUID(), projectName: own.project.name, createdAt: nowIso(), updatedAt: nowIso() };
    memBanners().unshift(b);
    return { ok: true, data: b };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.bannerRequest.create({ data: { ...base, startDate, endDate } });
  return { ok: true, data: dates({ ...row, projectName: own.project.name }) };
}
export async function reviewBanner(id: string, approve: boolean, note: string, adminId: string): Promise<StoredBanner | null> {
  const data = { status: approve ? "DISETUJUI" : "DITOLAK", reviewNote: note || null, reviewedBy: adminId };
  if (!hasDb()) {
    const b = memBanners().find((x) => x.id === id);
    if (!b) return null;
    Object.assign(b, data, { updatedAt: nowIso() });
    return b;
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.bannerRequest.update({
    where: { id }, data, include: { project: { select: { name: true } } },
  }).catch(() => null);
  return row ? dates({ ...row, projectName: row.project.name, project: undefined }) : null;
}

// --- Event gathering/training ---
export async function listEvents(): Promise<StoredEvent[]> {
  if (!hasDb()) return memEvents().map((e) => ({ ...e, rsvpCount: memRsvps().filter((r) => r.eventId === e.id).length }))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.event.findMany({
    include: { project: { select: { name: true } }, _count: { select: { rsvps: true } } },
    orderBy: { startsAt: "asc" },
  });
  return rows.map((r) => dates({
    ...r, projectName: r.project?.name ?? null, project: undefined,
    rsvpCount: r._count.rsvps, _count: undefined,
  })) as StoredEvent[];
}
export async function createEvent(
  body: Body, organizer: { role: string; name: string; id: string; company: string }
): Promise<Result<StoredEvent>> {
  const errors: Record<string, string> = {};
  const isAdmin = organizer.role === "ADMIN";
  const own = await ownProject(body, organizer.company, isAdmin, false);
  if ("error" in own) Object.assign(errors, own.error);
  const title = str(body.title), type = str(body.type), location = str(body.location);
  if (!title) errors.title = "Judul event wajib diisi.";
  if (!["GATHERING", "TRAINING"].includes(type)) errors.type = "Pilih tipe event (Gathering/Training).";
  if (!location) errors.location = "Lokasi atau link event wajib diisi.";
  const startsAt = new Date(str(body.startsAt));
  const endsAt = body.endsAt ? new Date(str(body.endsAt)) : null;
  if (isNaN(startsAt.getTime())) errors.startsAt = "Tanggal/jam mulai tidak valid.";
  if (endsAt && (isNaN(endsAt.getTime()) || endsAt < startsAt)) errors.endsAt = "Tanggal/jam selesai harus setelah mulai.";
  const quota = body.quota === "" || body.quota == null ? 0 : Number(body.quota);
  if (!Number.isInteger(quota) || quota < 0) errors.quota = "Kuota harus bilangan bulat 0 atau lebih (0 = tanpa batas).";
  if (Object.keys(errors).length) return { ok: false, status: ("status" in own && own.status) || 400, errors };
  const project = "project" in own ? own.project : null;
  const base = {
    title, type, startsAt: startsAt.toISOString(), endsAt: endsAt?.toISOString() ?? null,
    location, quota, description: str(body.description) || null,
    projectId: project?.id ?? null, organizerRole: organizer.role,
    organizerName: organizer.name, organizerId: organizer.id,
    status: isAdmin ? "DISETUJUI" : "MENUNGGU", reviewNote: null,
  };
  if (!hasDb()) {
    const e: StoredEvent = { ...base, id: crypto.randomUUID(), projectName: project?.name ?? null, rsvpCount: 0, createdAt: nowIso(), updatedAt: nowIso() };
    memEvents().push(e);
    return { ok: true, data: e };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.event.create({ data: { ...base, startsAt, endsAt } });
  return { ok: true, data: dates({ ...row, projectName: project?.name ?? null, rsvpCount: 0 }) };
}
export async function reviewEvent(id: string, approve: boolean, note: string): Promise<StoredEvent | null> {
  const data = { status: approve ? "DISETUJUI" : "DITOLAK", reviewNote: note || null };
  if (!hasDb()) {
    const e = memEvents().find((x) => x.id === id);
    if (!e) return null;
    Object.assign(e, data, { updatedAt: nowIso() });
    return { ...e, rsvpCount: memRsvps().filter((r) => r.eventId === id).length };
  }
  const { prisma } = await import("@/lib/prisma");
  const row = await prisma.event.update({
    where: { id }, data,
    include: { project: { select: { name: true } }, _count: { select: { rsvps: true } } },
  }).catch(() => null);
  return row ? dates({ ...row, projectName: row.project?.name ?? null, project: undefined, rsvpCount: row._count.rsvps, _count: undefined }) : null;
}
export async function rsvpEvent(eventId: string, memberId: string): Promise<Result<StoredEvent & { rsvped: boolean }>> {
  const events = await listEvents();
  const event = events.find((e) => e.id === eventId);
  if (!event || event.status !== "DISETUJUI")
    return { ok: false, status: 404, errors: { eventId: "Event tidak ditemukan atau belum disetujui." } };
  if (!hasDb()) {
    if (memRsvps().some((r) => r.eventId === eventId && r.memberId === memberId))
      return { ok: true, data: { ...event, rsvped: true } };
    if (event.quota > 0 && event.rsvpCount >= event.quota)
      return { ok: false, status: 409, errors: { eventId: "Kuota event sudah penuh." } };
    memRsvps().push({ eventId, memberId });
    return { ok: true, data: { ...event, rsvpCount: event.rsvpCount + 1, rsvped: true } };
  }
  const { prisma } = await import("@/lib/prisma");
  const existing = await prisma.eventRsvp.findUnique({ where: { eventId_memberId: { eventId, memberId } } });
  if (existing) return { ok: true, data: { ...event, rsvped: true } };
  if (event.quota > 0 && event.rsvpCount >= event.quota)
    return { ok: false, status: 409, errors: { eventId: "Kuota event sudah penuh." } };
  await prisma.eventRsvp.create({ data: { eventId, memberId } });
  return { ok: true, data: { ...event, rsvpCount: event.rsvpCount + 1, rsvped: true } };
}
export async function myRsvpIds(memberId: string): Promise<Set<string>> {
  if (!hasDb()) return new Set(memRsvps().filter((r) => r.memberId === memberId).map((r) => r.eventId));
  const { prisma } = await import("@/lib/prisma");
  const rows = await prisma.eventRsvp.findMany({ where: { memberId }, select: { eventId: true } });
  return new Set(rows.map((r) => r.eventId));
}
