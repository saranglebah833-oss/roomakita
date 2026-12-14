"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Users, X } from "lucide-react";

type EventItem = {
  id: string; title: string; type: "GATHERING" | "TRAINING";
  startsAt: string; endsAt: string; location?: string | null; quota?: number | null;
  description?: string | null; projectName?: string | null; organizerName?: string | null;
  status: string; rsvpCount: number; rsvped: boolean;
};

const errMsg = (j: any, fb: string) =>
  j?.error || (Array.isArray(j?.errors) ? j.errors.join(", ") : j?.errors && typeof j.errors === "object" ? Object.values(j.errors).flat().join(", ") : j?.errors) || fb;
const fmt = (iso: string) => new Date(iso).toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const TYPE_LABEL: Record<string, string> = { GATHERING: "Gathering", TRAINING: "Training" };

export default function EventMemberPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errMsg(json, "Gagal memuat event."));
      setEvents(json.events || []);
      setError("");
    } catch (e: any) { setError(e.message || "Terjadi kesalahan jaringan."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const byDay = useMemo(() => {
    const m = new Map<string, EventItem[]>();
    events.forEach((e) => { const k = dayKey(new Date(e.startsAt)); m.set(k, [...(m.get(k) || []), e]); });
    return m;
  }, [events]);

  const upcoming = useMemo(
    () => events.filter((e) => new Date(e.endsAt || e.startsAt).getTime() >= Date.now()).sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt)),
    [events]
  );
  const dayEvents = selectedDay ? byDay.get(selectedDay) || [] : [];

  async function rsvp(ev: EventItem) {
    setBusyId(ev.id); setError(""); setNotice("");
    try {
      const res = await fetch("/api/events/rsvp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ eventId: ev.id }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(res.status === 409 ? errMsg(json, "Kuota event sudah penuh.") : errMsg(json, "Gagal mendaftar event."));
      const updated: EventItem = json.event || { ...ev, rsvped: true, rsvpCount: ev.rsvpCount + 1 };
      setEvents((prev) => prev.map((e) => (e.id === updated.id ? { ...e, ...updated } : e)));
      setSelected((prev) => (prev?.id === updated.id ? { ...prev, ...updated } : prev));
      setNotice(`Berhasil terdaftar di "${updated.title}". Sampai jumpa di lokasi!`);
    } catch (e: any) { setError(e.message); load(); }
    finally { setBusyId(""); }
  }

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const lead = (first.getDay() + 6) % 7; // Senin = kolom pertama
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const moveMonth = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  const rsvpButton = (ev: EventItem) => {
    const full = ev.quota != null && ev.rsvpCount >= ev.quota;
    return (
      <button type="button" disabled={ev.rsvped || full || busyId === ev.id} onClick={() => rsvp(ev)}
        className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0">
        {busyId === ev.id ? "Memproses..." : ev.rsvped ? "Sudah Terdaftar" : full ? "Kuota Penuh" : "Daftar / RSVP"}
      </button>
    );
  };

  const eventCard = (ev: EventItem) => (
    <article key={ev.id} className="border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:border-[#B3E2FA] transition-colors">
      <button type="button" onClick={() => setSelected(ev)} className="flex-1 text-left cursor-pointer min-w-0">
        <span className="px-2 py-0.5 rounded-full bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA] text-[11px] font-bold">{TYPE_LABEL[ev.type] || ev.type}</span>
        {ev.rsvped && <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">Terdaftar</span>}
        <h3 className="text-sm font-extrabold text-[#0F172A] mt-1.5">{ev.title}</h3>
        <p className="text-xs text-[#64748B] mt-0.5">{fmt(ev.startsAt)}{ev.location ? ` • ${ev.location}` : ""}</p>
        <p className="text-xs text-[#64748B] mt-0.5 flex items-center gap-1"><Users className="w-3.5 h-3.5 text-[#0091DA]" /> {ev.rsvpCount}{ev.quota != null ? ` / ${ev.quota}` : ""} peserta{ev.projectName ? ` • ${ev.projectName}` : ""}</p>
      </button>
      {rsvpButton(ev)}
    </article>
  );

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2"><CalendarDays className="w-5 h-5 text-[#0091DA]" /> Event Member</h1>
          <p className="text-xs text-[#64748B] mt-0.5">Gathering dan training khusus member RoomaKita. Daftar sebelum kuota penuh.</p>
        </header>

        {error && <div className="p-3 rounded-xl text-xs bg-red-50 border border-red-200 text-red-700">{error}</div>}
        {notice && <div className="p-3 rounded-xl text-xs bg-emerald-50 border border-emerald-200 text-emerald-800">{notice}</div>}

        {loading ? <div className="rk-card h-64 animate-pulse" /> : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
            <section className="rk-card p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-3">
                <button type="button" onClick={() => moveMonth(-1)} aria-label="Bulan sebelumnya" className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F4F9FE] cursor-pointer"><ChevronLeft className="w-4 h-4 text-[#0091DA]" /></button>
                <h2 className="text-sm font-extrabold text-[#0F172A] capitalize">{month.toLocaleDateString("id-ID", { month: "long", year: "numeric" })}</h2>
                <button type="button" onClick={() => moveMonth(1)} aria-label="Bulan berikutnya" className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F4F9FE] cursor-pointer"><ChevronRight className="w-4 h-4 text-[#0091DA]" /></button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#64748B] mb-1">
                {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                  if (!d) return <span key={i} />;
                  const k = dayKey(d); const list = byDay.get(k) || [];
                  const isToday = k === dayKey(new Date());
                  return (
                    <button key={i} type="button" onClick={() => { setSelectedDay(k); if (list.length === 1) setSelected(list[0]); }}
                      className={`relative aspect-square rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${selectedDay === k ? "bg-[#0091DA] text-white border-[#0091DA]" : isToday ? "border-[#0091DA] text-[#0091DA]" : "border-transparent text-[#0F172A] hover:bg-[#F4F9FE]"}`}>
                      {d.getDate()}
                      {list.length > 0 && <span className={`w-1.5 h-1.5 rounded-full ${selectedDay === k ? "bg-white" : "bg-[#0091DA]"}`} title={`${list.length} event`} />}
                    </button>
                  );
                })}
              </div>
              {selectedDay && (
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] space-y-2">
                  <p className="text-xs font-bold text-[#0F172A]">Event pada tanggal terpilih</p>
                  {dayEvents.length === 0 ? <p className="text-xs text-[#64748B]">Tidak ada event di tanggal ini.</p> : dayEvents.map(eventCard)}
                </div>
              )}
            </section>

            <section className="rk-card p-5 lg:col-span-3">
              <h2 className="text-base font-extrabold text-[#0F172A] pb-3 border-b border-[#E2E8F0] mb-3">Event Mendatang</h2>
              {upcoming.length === 0 ? <p className="text-xs text-[#64748B]">Belum ada event mendatang. Pantau terus halaman ini ya.</p>
                : <div className="space-y-3">{upcoming.map(eventCard)}</div>}
            </section>
          </div>
        )}

        {selected && (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-3" onClick={() => setSelected(null)}>
            <div className="rk-card w-full max-w-lg p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA] text-[11px] font-bold">{TYPE_LABEL[selected.type] || selected.type}</span>
                  <h2 className="text-base font-extrabold text-[#0F172A] mt-1.5">{selected.title}</h2>
                </div>
                <button type="button" onClick={() => setSelected(null)} aria-label="Tutup" className="p-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F4F9FE] cursor-pointer"><X className="w-4 h-4 text-[#64748B]" /></button>
              </div>
              <div className="text-xs text-[#64748B] space-y-1.5">
                <p className="flex gap-1.5"><CalendarDays className="w-3.5 h-3.5 text-[#0091DA] shrink-0" /> {fmt(selected.startsAt)} — {fmt(selected.endsAt)}</p>
                {selected.location && <p className="flex gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#0091DA] shrink-0" /> {selected.location}</p>}
                <p className="flex gap-1.5"><Users className="w-3.5 h-3.5 text-[#0091DA] shrink-0" /> {selected.rsvpCount}{selected.quota != null ? ` dari ${selected.quota}` : ""} peserta terdaftar</p>
                {selected.projectName && <p>Proyek: <b className="text-[#0F172A]">{selected.projectName}</b></p>}
                {selected.organizerName && <p>Penyelenggara: <b className="text-[#0F172A]">{selected.organizerName}</b></p>}
                {selected.description && <p className="whitespace-pre-line text-[#0F172A] pt-1">{selected.description}</p>}
              </div>
              <div className="flex justify-end pt-1">{rsvpButton(selected)}</div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
