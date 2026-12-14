"use client";

import { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { CalendarDays, Check, ImageIcon, Megaphone, X } from "lucide-react";
import { formatDate, formatDateTime } from "@/lib/format";

interface Banner {
  id: string; projectId: string; projectName: string; developerCompany: string;
  headline: string; imageUrl: string; ctaLabel: string | null;
  startDate: string; endDate: string; status: string; reviewNote: string | null;
}
interface EventRow {
  id: string; title: string; type: string; startsAt: string; endsAt: string | null;
  location: string; quota: number; description: string | null; projectName: string | null;
  organizerRole: string; organizerName: string; status: string; rsvpCount: number;
}

const STATUS_CLS: Record<string, string> = {
  MENUNGGU: "bg-amber-50 text-amber-700 border-amber-200",
  DISETUJUI: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  DITOLAK: "bg-red-50 text-red-600 border-red-200",
};
const STATUS_LABEL: Record<string, string> = { MENUNGGU: "Menunggu", DISETUJUI: "Disetujui", DITOLAK: "Ditolak" };
const inputCls = "w-full rounded-xl border border-[#DCEBF7] bg-[#F4F9FE] px-3 py-2 text-xs focus:outline-none focus:border-[#0091DA]";

async function api(url: string, init?: RequestInit) {
  const r = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || (Array.isArray(d.errors) ? d.errors.join(" ") : "") || "Permintaan gagal.");
  return d;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${STATUS_CLS[status] ?? "bg-slate-100 text-[#64748B] border-slate-200"}`}>
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export default function AdminKontenPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ title: "", type: "GATHERING", startsAt: "", endsAt: "", location: "", quota: "", description: "", projectId: "" });

  const load = useCallback(async () => {
    try {
      const [b, e] = await Promise.all([api("/api/admin/banners"), api("/api/events")]);
      setBanners(b.banners ?? []);
      setEvents(e.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data konten.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function review(kind: "banners" | "events", id: string, action: "APPROVE" | "REJECT") {
    const reviewNote = (notes[id] ?? "").trim();
    if (action === "REJECT" && !reviewNote) return setError("Penolakan wajib disertai catatan alasan.");
    setBusy(id + action); setError("");
    try {
      await api(`/api/admin/${kind}`, { method: "PATCH", body: JSON.stringify({ id, action, reviewNote: reviewNote || undefined }) });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan keputusan.");
    } finally { setBusy(""); }
  }

  async function createEvent(ev: React.FormEvent) {
    ev.preventDefault();
    setBusy("create"); setError("");
    try {
      await api("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(), type: form.type,
          startsAt: new Date(form.startsAt).toISOString(),
          endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : undefined,
          location: form.location.trim(), quota: Number(form.quota),
          description: form.description.trim() || undefined,
          projectId: form.projectId.trim() || undefined,
        }),
      });
      setForm({ title: "", type: "GATHERING", startsAt: "", endsAt: "", location: "", quota: "", description: "", projectId: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat event.");
    } finally { setBusy(""); }
  }

  const reviewButtons = (kind: "banners" | "events", id: string, status: string) =>
    status === "MENUNGGU" && (
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input value={notes[id] ?? ""} onChange={(e) => setNotes({ ...notes, [id]: e.target.value })}
          placeholder="Catatan (wajib bila ditolak)" className={`${inputCls} sm:flex-1`} />
        <div className="flex gap-2">
          <button type="button" disabled={!!busy} onClick={() => review(kind, id, "APPROVE")}
            className="inline-flex items-center gap-1 rounded-xl bg-[#16A34A] px-3 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">
            <Check className="h-3.5 w-3.5" /> Setujui
          </button>
          <button type="button" disabled={!!busy} onClick={() => review(kind, id, "REJECT")}
            className="inline-flex items-center gap-1 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">
            <X className="h-3.5 w-3.5" /> Tolak
          </button>
        </div>
      </div>
    );

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="max-w-[1160px] space-y-5">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">Konten: Banner Booster & Event</h1>
          <p className="mt-0.5 text-xs text-[#64748B]">Review pengajuan banner developer, kelola event, dan buat event admin.</p>
        </header>

        {error && <p className="rk-card border-red-200 px-5 py-3 text-xs font-bold text-red-600">{error}</p>}
        {loading && <p className="rk-card p-6 text-xs text-[#64748B]">Memuat data konten…</p>}

        {!loading && (
          <>
            <section className="rk-card space-y-4 p-5">
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
                  <Megaphone className="h-4 w-4 text-[#0091DA]" /> Pengajuan Banner Booster ({banners.length})
                </h2>
                <p className="mt-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-700">
                  Catatan: pembayaran booster belum terhubung ke payment gateway — persetujuan di sini belum memverifikasi pembayaran developer.
                </p>
              </div>
              {banners.length === 0 && <p className="text-xs text-[#64748B]">Belum ada pengajuan banner booster.</p>}
              {banners.map((b) => (
                <article key={b.id} className="space-y-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row">
                    {b.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={b.imageUrl} alt={b.headline} className="h-28 w-full shrink-0 rounded-xl border border-[#DCEBF7] object-cover sm:w-48" />
                    ) : (
                      <div className="flex h-28 w-full shrink-0 items-center justify-center rounded-xl border border-[#DCEBF7] bg-white text-[#94A3B8] sm:w-48">
                        <ImageIcon className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-extrabold text-[#0F172A]">{b.headline}</h3>
                        <StatusBadge status={b.status} />
                      </div>
                      <p className="text-xs text-[#64748B]">{b.projectName} • {b.developerCompany}</p>
                      <p className="text-xs text-[#64748B]">Periode tayang: {formatDate(b.startDate)} – {formatDate(b.endDate)}</p>
                      {b.ctaLabel && <p className="text-xs text-[#64748B]">Tombol CTA: “{b.ctaLabel}”</p>}
                      {b.reviewNote && <p className="text-xs text-[#64748B]">Catatan review: {b.reviewNote}</p>}
                    </div>
                  </div>
                  {reviewButtons("banners", b.id, b.status)}
                </article>
              ))}
            </section>

            <section className="rk-card space-y-4 p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
                <CalendarDays className="h-4 w-4 text-[#0091DA]" /> Semua Event ({events.length})
              </h2>
              {events.length === 0 && <p className="text-xs text-[#64748B]">Belum ada event.</p>}
              {events.map((e) => (
                <article key={e.id} className="space-y-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 p-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold text-[#0F172A]">{e.title}</h3>
                      <StatusBadge status={e.status} />
                      <span className="rounded-full border border-[#DCEBF7] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#334155]">{e.type}</span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {formatDateTime(e.startsAt)}{e.endsAt ? ` – ${formatDateTime(e.endsAt)}` : ""} • {e.location}
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Penyelenggara: {e.organizerName} ({e.organizerRole}){e.projectName ? ` • Proyek: ${e.projectName}` : ""} • Kuota {e.quota} • RSVP {e.rsvpCount}
                    </p>
                    {e.description && <p className="text-xs leading-relaxed text-[#334155]">{e.description}</p>}
                  </div>
                  {reviewButtons("events", e.id, e.status)}
                </article>
              ))}

              <form onSubmit={createEvent} className="space-y-3 rounded-2xl border border-[#DCEBF7] p-4">
                <h3 className="text-xs font-extrabold text-[#0F172A]">Buat Event Admin (langsung disetujui)</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Judul event *" className={inputCls} />
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputCls}>
                    <option value="GATHERING">Gathering</option>
                    <option value="TRAINING">Training</option>
                  </select>
                  <label className="space-y-1 text-[11px] font-bold text-[#64748B]">Mulai *
                    <input required type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} className={inputCls} />
                  </label>
                  <label className="space-y-1 text-[11px] font-bold text-[#64748B]">Selesai (opsional)
                    <input type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} className={inputCls} />
                  </label>
                  <input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Lokasi *" className={inputCls} />
                  <input required type="number" min={1} value={form.quota} onChange={(e) => setForm({ ...form, quota: e.target.value })} placeholder="Kuota peserta *" className={inputCls} />
                  <input value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} placeholder="ID proyek terkait (opsional)" className={inputCls} />
                </div>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi event (opsional)" rows={3} className={inputCls} />
                <button type="submit" disabled={busy === "create"}
                  className="rk-btn-primary rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer">
                  {busy === "create" ? "Menyimpan…" : "Buat Event"}
                </button>
              </form>
            </section>
          </>
        )}
      </div>
    </AuthGuard>
  );
}
