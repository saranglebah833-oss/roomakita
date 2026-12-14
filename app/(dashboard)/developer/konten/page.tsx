"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { formatDate, formatDateTime } from "@/lib/format";
import { CalendarDays, Clapperboard, ImagePlus, Loader2, MapPin, Megaphone, Play, Plus, Users, X } from "lucide-react";

interface Project { id: string; name: string; developerCompany: string; isVerified: boolean }
interface Video { id: string; projectId: string; projectName: string; title: string; videoUrl: string; thumbnailUrl: string | null; createdAt: string }
type ReviewStatus = "MENUNGGU" | "DISETUJUI" | "DITOLAK";
interface Banner { id: string; projectId: string; projectName: string; headline: string; imageUrl: string; ctaLabel: string | null; startDate: string; endDate: string; status: ReviewStatus; reviewNote: string | null }
interface EventItem { id: string; title: string; type: "GATHERING" | "TRAINING"; startsAt: string; endsAt: string | null; location: string; quota: number; description: string | null; projectId: string | null; projectName: string | null; organizerRole: string; organizerName: string; status: ReviewStatus; rsvpCount: number; rsvped: boolean }

const inputCls = "w-full px-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]";
const labelCls = "block text-[11px] font-bold text-[#475569] mb-1";
const MAX_FILE = 2 * 1024 * 1024;
const REVIEW: Record<ReviewStatus, [string, string]> = {
  MENUNGGU: ["Menunggu Review", "bg-amber-50 text-amber-700 border-amber-200"],
  DISETUJUI: ["Disetujui", "bg-emerald-50 text-[#16A34A] border-emerald-200"],
  DITOLAK: ["Ditolak", "bg-red-50 text-red-700 border-red-200"],
};
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.errors ? Object.values(d.errors as Record<string, string>).join(" ") : d.error || "Terjadi kesalahan. Coba lagi.");
  return d as T;
}
async function fileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" bukan file gambar. Pilih file JPG, PNG, atau WebP.`);
  if (file.size > MAX_FILE) throw new Error(`"${file.name}" lebih dari 2 MB. Kompres dulu ya.`);
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error(`Gagal membaca "${file.name}".`));
    r.readAsDataURL(file);
  });
}
const Field = ({ label, children }: { label: string; children: React.ReactNode }) =>
  <div><label className={labelCls}>{label}</label>{children}</div>;
const Badge = ({ status }: { status: ReviewStatus }) => {
  const [label, cls] = REVIEW[status] ?? [status, "bg-white text-[#64748B] border-[#E2E8F0]"];
  return <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${cls}`}>{label}</span>;
};
function SingleImage({ label, value, onChange, onError }: { label: string; value: string; onChange: (v: string) => void; onError: (m: string) => void }) {
  return (
    <Field label={`${label} (maks. 2 MB)`}>
      <div className="flex items-center gap-2">
        {value && <img src={value} alt={label} className="w-16 h-11 rounded-lg object-cover border border-[#DCEBF7]" />}
        <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
          <ImagePlus className="w-3.5 h-3.5" /> Upload
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) try { onChange(await fileToDataUrl(file)); } catch (err) { onError((err as Error).message); }
            e.target.value = "";
          }} />
        </label>
        {value && <button type="button" aria-label={`Hapus ${label}`} onClick={() => onChange("")} className="text-[#64748B] cursor-pointer"><X className="w-4 h-4" /></button>}
      </div>
      <input className={`${inputCls} mt-2`} placeholder="atau tempel URL gambar https://…"
        value={value.startsWith("data:") ? "" : value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export default function DeveloperKontenPage() {
  const { showToast } = useFavoriteModal();
  const [projects, setProjects] = useState<Project[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [video, setVideo] = useState({ projectId: "", title: "", videoUrl: "", thumbnailUrl: "" });
  const [banner, setBanner] = useState({ projectId: "", headline: "", imageUrl: "", ctaLabel: "", startDate: "", endDate: "" });
  const [event, setEvent] = useState({ title: "", type: "GATHERING", startsAt: "", endsAt: "", location: "", quota: "", description: "", projectId: "" });
  const setter = <T extends object>(set: React.Dispatch<React.SetStateAction<T>>) =>
    (k: keyof T) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      set((p) => ({ ...p, [k]: e.target.value }));
  const setV = setter(setVideo), setB = setter(setBanner), setE = setter(setEvent);
  const myEvents = events.filter((e) => e.organizerRole === "DEVELOPER");
  const spin = <Loader2 className="w-3.5 h-3.5 animate-spin" />;

  useEffect(() => {
    Promise.allSettled([
      api<{ projects: Project[] }>("/api/developer/projects"),
      api<{ videos: Video[] }>("/api/developer/videos"),
      api<{ banners: Banner[] }>("/api/developer/banners"),
      api<{ events: EventItem[] }>("/api/events"),
    ]).then(([p, v, b, ev]) => {
      const errs: string[] = [];
      if (p.status === "fulfilled") {
        setProjects(p.value.projects ?? []);
        const first = p.value.projects?.[0]?.id ?? "";
        setVideo((f) => ({ ...f, projectId: f.projectId || first }));
        setBanner((f) => ({ ...f, projectId: f.projectId || first }));
      } else errs.push(p.reason.message);
      if (v.status === "fulfilled") setVideos(v.value.videos ?? []); else errs.push(v.reason.message);
      if (b.status === "fulfilled") setBanners(b.value.banners ?? []); else errs.push(b.reason.message);
      if (ev.status === "fulfilled") setEvents(ev.value.events ?? []); else errs.push(ev.reason.message);
      if (errs.length) setError([...new Set(errs)].join(" "));
    }).finally(() => setLoading(false));
  }, []);

  async function post<T>(key: string, url: string, body: object, ok: (d: T) => void, msg: string) {
    setBusy(key); setError("");
    try {
      const d = await api<T>(url, { method: "POST", body: JSON.stringify(body) });
      ok(d); showToast("Berhasil!", msg);
    } catch (e) { setError((e as Error).message); }
    setBusy("");
  }
  const projectOptions = (optional = false) => (<>
    {optional && <option value="">Tanpa proyek terkait</option>}
    {projects.map((p) => <option key={p.id} value={p.id}>{p.name}{p.isVerified ? "" : " (menunggu verifikasi)"}</option>)}
  </>);
  const noProject = !loading && !projects.length && (
    <p className="text-xs text-[#64748B]">Belum ada perumahan. Upload perumahan dulu di{" "}
      <Link href="/developer/proyek" className="font-bold text-[#0091DA]">Manajemen Proyek</Link>.</p>
  );
  const submitBtn = (key: string, label: string) => (
    <button type="submit" disabled={busy === key}
      className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
      {busy === key ? spin : <Plus className="w-3.5 h-3.5" />}{busy === key ? "Mengirim…" : label}</button>
  );

  return (
    <AuthGuard allowedRoles={["DEVELOPER", "ADMIN"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
            <Clapperboard className="w-5 h-5 text-[#0091DA]" /> Konten & Promosi</h1>
          <p className="text-xs text-[#64748B] mt-0.5">Video preview perumahan, banner iklan booster, dan event gathering/training untuk member RoomaKita.</p>
        </header>
        {error && <p className="text-xs text-red-600 rounded-xl border border-red-200 bg-red-50 px-4 py-3">{error}</p>}
        {loading && <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5">{spin} Memuat konten…</p>}

        <section className="rk-card p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
            <Play className="w-4 h-4 text-[#0091DA]" /> Video Preview Perumahan</h2>
          {noProject}
          {!!projects.length && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              if (!video.projectId) return setError("Pilih proyek untuk video ini.");
              if (!/^https?:\/\//.test(video.videoUrl.trim())) return setError("URL video harus diawali https:// (YouTube atau file MP4).");
              post<{ video: Video }>("video", "/api/developer/videos",
                { projectId: video.projectId, title: video.title.trim(), videoUrl: video.videoUrl.trim(),
                  ...(video.thumbnailUrl.trim() ? { thumbnailUrl: video.thumbnailUrl.trim() } : {}) },
                (d) => { setVideos((p) => [d.video, ...p]); setVideo((f) => ({ ...f, title: "", videoUrl: "", thumbnailUrl: "" })); },
                "Video preview tersimpan.");
            }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Proyek *"><select className={inputCls} value={video.projectId} onChange={setV("projectId")}>{projectOptions()}</select></Field>
                <Field label="Judul Video *"><input required className={inputCls} value={video.title} onChange={setV("title")} placeholder="Tur Rumah Tipe 45/84" /></Field>
                <Field label="URL Video (YouTube / MP4) *">
                  <input required className={inputCls} value={video.videoUrl} onChange={setV("videoUrl")} placeholder="https://youtube.com/watch?v=… atau https://…/video.mp4" /></Field>
                <SingleImage label="Thumbnail (opsional)" value={video.thumbnailUrl}
                  onChange={(v) => setVideo((f) => ({ ...f, thumbnailUrl: v }))} onError={setError} />
              </div>
              <div className="flex justify-end">{submitBtn("video", "Tambah Video")}</div>
            </form>
          )}
          {!loading && !videos.length && <p className="text-xs text-[#64748B]">Belum ada video preview.</p>}
          <div className="space-y-2">
            {videos.map((v) => (
              <div key={v.id} className="p-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {v.thumbnailUrl
                    ? <img src={v.thumbnailUrl} alt={v.title} className="w-20 h-12 rounded-lg object-cover border border-[#DCEBF7] shrink-0" />
                    : <div className="w-20 h-12 rounded-lg border border-[#DCEBF7] bg-white shrink-0 flex items-center justify-center"><Play className="w-4 h-4 text-[#0091DA]" /></div>}
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0F172A] truncate">{v.title}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{v.projectName} • {formatDate(v.createdAt)}</p>
                  </div>
                </div>
                <a href={v.videoUrl} target="_blank" rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold shrink-0">Buka Video</a>
              </div>
            ))}
          </div>
        </section>

        <section className="rk-card p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#0091DA]" /> Banner Iklan Booster</h2>
          <p className="text-[11px] text-[#64748B]">Ajukan banner untuk proyek Anda sendiri. Pengajuan direview admin sebelum tayang. Catatan: pembayaran booster belum tersedia — saat ini pengajuan hanya masuk antrean review, belum ada tagihan.</p>
          {noProject}
          {!!projects.length && (
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              if (!banner.projectId) return setError("Pilih proyek untuk banner ini.");
              if (!banner.imageUrl.trim()) return setError("Upload gambar banner atau isi URL gambarnya.");
              if (banner.endDate < banner.startDate) return setError("Tanggal selesai tayang tidak boleh sebelum tanggal mulai.");
              post<{ banner: Banner }>("banner", "/api/developer/banners",
                { projectId: banner.projectId, headline: banner.headline.trim(), imageUrl: banner.imageUrl.trim(),
                  ...(banner.ctaLabel.trim() ? { ctaLabel: banner.ctaLabel.trim() } : {}),
                  startDate: banner.startDate, endDate: banner.endDate },
                (d) => { setBanners((p) => [d.banner, ...p]); setBanner((f) => ({ ...f, headline: "", imageUrl: "", ctaLabel: "", startDate: "", endDate: "" })); },
                "Pengajuan banner terkirim, menunggu review admin.");
            }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Proyek *"><select className={inputCls} value={banner.projectId} onChange={setB("projectId")}>{projectOptions()}</select></Field>
                <Field label="Headline *"><input required className={inputCls} value={banner.headline} onChange={setB("headline")} placeholder="Promo DP 5% — Unit Terbatas!" /></Field>
                <SingleImage label="Gambar Banner *" value={banner.imageUrl}
                  onChange={(v) => setBanner((f) => ({ ...f, imageUrl: v }))} onError={setError} />
                <Field label="Label Tombol CTA (opsional)"><input className={inputCls} value={banner.ctaLabel} onChange={setB("ctaLabel")} placeholder="Lihat Unit" /></Field>
                <Field label="Mulai Tayang *"><input required type="date" className={inputCls} value={banner.startDate} onChange={setB("startDate")} /></Field>
                <Field label="Selesai Tayang *"><input required type="date" className={inputCls} value={banner.endDate} onChange={setB("endDate")} /></Field>
              </div>
              <div className="flex justify-end">{submitBtn("banner", "Ajukan Banner")}</div>
            </form>
          )}
          {!loading && !banners.length && <p className="text-xs text-[#64748B]">Belum ada pengajuan banner.</p>}
          <div className="space-y-2">
            {banners.map((b) => (
              <div key={b.id} className="p-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={b.imageUrl} alt={b.headline} className="w-20 h-12 rounded-lg object-cover border border-[#DCEBF7] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#0F172A] truncate">{b.headline}</p>
                    <p className="text-[11px] text-[#64748B] truncate">{b.projectName} • {formatDate(b.startDate)} – {formatDate(b.endDate)}{b.ctaLabel ? ` • CTA: ${b.ctaLabel}` : ""}</p>
                    {b.status === "DITOLAK" && b.reviewNote && <p className="text-[11px] text-red-700">Ditolak: {b.reviewNote}</p>}
                  </div>
                </div>
                <Badge status={b.status} />
              </div>
            ))}
          </div>
        </section>

        <section className="rk-card p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#0091DA]" /> Event Gathering / Training</h2>
          <p className="text-[11px] text-[#64748B]">Event yang Anda buat berstatus menunggu persetujuan admin. Setelah disetujui, event tampil di kalender pada dashboard member (tidak tampil di halaman publik).</p>
          <form className="space-y-3" onSubmit={(e) => {
            e.preventDefault();
            if (Number(event.quota) < 1) return setError("Kuota peserta minimal 1.");
            if (event.endsAt && event.endsAt < event.startsAt) return setError("Waktu selesai tidak boleh sebelum waktu mulai.");
            post<{ event: EventItem }>("event", "/api/events",
              { title: event.title.trim(), type: event.type, startsAt: new Date(event.startsAt).toISOString(),
                ...(event.endsAt ? { endsAt: new Date(event.endsAt).toISOString() } : {}),
                location: event.location.trim(), quota: Number(event.quota),
                ...(event.description.trim() ? { description: event.description.trim() } : {}),
                ...(event.projectId ? { projectId: event.projectId } : {}) },
              (d) => { setEvents((p) => [d.event, ...p]); setEvent({ title: "", type: "GATHERING", startsAt: "", endsAt: "", location: "", quota: "", description: "", projectId: "" }); },
              "Event terkirim, menunggu persetujuan admin.");
          }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Field label="Judul Event *"><input required className={inputCls} value={event.title} onChange={setE("title")} placeholder="Gathering Agent & Open House" /></Field>
              <Field label="Jenis Event *">
                <select className={inputCls} value={event.type} onChange={setE("type")}>
                  <option value="GATHERING">Gathering</option><option value="TRAINING">Training</option>
                </select></Field>
              <Field label="Mulai *"><input required type="datetime-local" className={inputCls} value={event.startsAt} onChange={setE("startsAt")} /></Field>
              <Field label="Selesai (opsional)"><input type="datetime-local" className={inputCls} value={event.endsAt} onChange={setE("endsAt")} /></Field>
              <Field label="Lokasi *"><input required className={inputCls} value={event.location} onChange={setE("location")} placeholder="Marketing Gallery / Zoom" /></Field>
              <Field label="Kuota Peserta *"><input required type="number" min={1} className={inputCls} value={event.quota} onChange={setE("quota")} placeholder="50" /></Field>
              <Field label="Proyek Terkait (opsional)">
                <select className={inputCls} value={event.projectId} onChange={setE("projectId")}>{projectOptions(true)}</select></Field>
              <Field label="Deskripsi (opsional)">
                <textarea rows={2} className={inputCls} value={event.description} onChange={setE("description")} placeholder="Agenda, pembicara, yang perlu dibawa…" /></Field>
            </div>
            <div className="flex justify-end">{submitBtn("event", "Buat Event")}</div>
          </form>
          <h3 className="text-xs font-extrabold text-[#0F172A]">Event Saya ({myEvents.length})</h3>
          {!loading && !myEvents.length && <p className="text-xs text-[#64748B]">Belum ada event. Buat event pertama lewat form di atas.</p>}
          <div className="space-y-2">
            {myEvents.map((ev) => (
              <div key={ev.id} className="p-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-extrabold text-[#0F172A] truncate">{ev.title}
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-[#E6F5FC] text-[#0091DA] border border-[#DCEBF7] text-[10px] font-bold">
                      {ev.type === "TRAINING" ? "Training" : "Gathering"}</span></p>
                  <p className="text-[11px] text-[#64748B]">{formatDateTime(ev.startsAt)}{ev.endsAt ? ` – ${formatDateTime(ev.endsAt)}` : ""}{ev.projectName ? ` • ${ev.projectName}` : ""}</p>
                  <p className="text-[11px] text-[#64748B] flex items-center gap-3">
                    <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 text-[#0091DA]" />{ev.location}</span>
                    <span className="inline-flex items-center gap-1"><Users className="w-3 h-3 text-[#0091DA]" />{ev.rsvpCount}/{ev.quota} peserta</span></p>
                  {ev.description && <p className="text-[11px] text-[#64748B] truncate">{ev.description}</p>}
                </div>
                <Badge status={ev.status} />
              </div>
            ))}
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
