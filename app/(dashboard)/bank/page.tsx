"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession } from "@/lib/auth";
import { Bell, CheckCircle2, Clock, FileText, Landmark, Search, Upload, XCircle } from "lucide-react";

type Application = { id: string; projectName?: string; unitCode?: string; unitTypeName?: string; bankName?: string | null;
  memberName?: string; memberEmail?: string; status: string; documents: { docType: string; fileUrl: string }[];
  reviewNote?: string | null; sp3kUrl?: string | null; createdAt: string };
type Notif = { id: string; title: string; body: string; isRead: boolean; createdAt: string; applicationId?: string | null };

const STATUS: Record<string, { label: string; cls: string }> = {
  BOOKING: { label: "Booking", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  MENUNGGU_BANK: { label: "Menunggu Review", cls: "bg-[#E6F5FC] text-[#0091DA] border-[#B3E2FA]" },
  DISETUJUI: { label: "Disetujui", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  DITOLAK: { label: "Ditolak", cls: "bg-red-50 text-red-700 border-red-200" },
};
const DOC_LABEL: Record<string, string> = { KTP: "KTP", KK: "Kartu Keluarga", NPWP: "NPWP", SLIP_GAJI: "Slip Gaji", REKENING_KORAN: "Rekening Koran", PENDUKUNG: "Pendukung" };
const errMsg = (j: any, fb: string) =>
  j?.error || (Array.isArray(j?.errors) ? j.errors.join(", ") : j?.errors && typeof j.errors === "object" ? Object.values(j.errors).flat().join(", ") : j?.errors) || fb;
const fmtDate = (iso: string) => new Date(iso).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function BankPage() {
  const [bankName, setBankName] = useState("Bank");
  const [apps, setApps] = useState<Application[]>([]);
  const [notifs, setNotifs] = useState<Notif[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("SEMUA");
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    try {
      const [a, n] = await Promise.all(["/api/bank/kpr", "/api/bank/notifications"].map((u) => fetch(u, { cache: "no-store" })));
      const [aj, nj] = await Promise.all([a, n].map((r) => r.json().catch(() => ({}))));
      if (!a.ok) throw new Error(errMsg(aj, "Gagal memuat pengajuan KPR."));
      setApps(aj.applications || []);
      if (n.ok) setNotifs(nj.notifications || []);
    } catch (e: any) { setError(e.message || "Terjadi kesalahan jaringan."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const s = getAuthSession() as (ReturnType<typeof getAuthSession> & { bankName?: string }) | null;
    setBankName(s?.bankName || s?.fullName || "Bank");
    load();
  }, [load]);

  const unread = notifs.filter((n) => !n.isRead).length;
  const count = (st: string) => apps.filter((a) => a.status === st).length;
  const pending = count("MENUNGGU_BANK");
  const q = query.trim().toLowerCase();
  const shown = apps.filter((a) => (filter === "SEMUA" || a.status === filter) &&
    (!q || [a.memberName, a.projectName, a.unitCode, a.unitTypeName].some((v) => (v || "").toLowerCase().includes(q))));

  async function markRead(n: Notif) {
    if (n.isRead) return;
    setNotifs((prev) => prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    try {
      const res = await fetch("/api/bank/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: n.id }) });
      if (!res.ok) throw new Error(errMsg(await res.json().catch(() => ({})), "Gagal menandai notifikasi."));
    } catch (e: any) { setError(e.message); load(); }
  }

  async function review(app: Application, action: "APPROVE" | "REJECT") {
    const reviewNote = notes[app.id]?.trim() || "";
    if (action === "REJECT" && !reviewNote) return setError("Penolakan wajib disertai catatan alasan untuk member.");
    setBusyId(app.id); setError(""); setNotice("");
    try {
      const res = await fetch("/api/bank/kpr", { method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: app.id, action, ...(reviewNote ? { reviewNote } : {}) }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errMsg(json, "Gagal memproses review."));
      setNotice(action === "APPROVE" ? `Pengajuan ${app.memberName || "member"} disetujui.` : `Pengajuan ${app.memberName || "member"} ditolak dengan catatan.`);
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setBusyId(""); }
  }

  async function uploadSp3k(app: Application, file: File) {
    if (file.size > 2 * 1024 * 1024) return setError("File SP3K maksimal 2 MB.");
    setBusyId(app.id); setError(""); setNotice("");
    try {
      const sp3kUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result)); r.onerror = reject; r.readAsDataURL(file);
      });
      const res = await fetch("/api/bank/kpr", { method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: app.id, action: "UPLOAD_SP3K", sp3kUrl }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errMsg(json, "Gagal mengunggah SP3K."));
      setNotice(`SP3K untuk ${app.memberName || "member"} tersimpan.`);
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setBusyId(""); }
  }

  return (
    <AuthGuard allowedRoles={["BANK"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2"><Landmark className="w-5 h-5 text-[#0091DA]" /> Panel {bankName}</h1>
            <p className="text-xs text-[#64748B] mt-0.5">Review pengajuan KPR member RoomaKita yang masuk ke bank Anda.</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E6F5FC] text-[#0091DA] text-xs font-bold border border-[#B3E2FA] self-start sm:self-auto">
            {pending} menunggu review{unread > 0 ? ` • ${unread} notifikasi baru` : ""}
          </span>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Menunggu Review", value: pending, icon: Clock, cls: "text-[#0091DA] bg-[#E6F5FC]" },
            { label: "Disetujui", value: count("DISETUJUI"), icon: CheckCircle2, cls: "text-emerald-600 bg-emerald-50" },
            { label: "Ditolak", value: count("DITOLAK"), icon: XCircle, cls: "text-red-600 bg-red-50" },
            { label: "Total Pengajuan", value: apps.length, icon: FileText, cls: "text-[#0F172A] bg-[#F1F5F9]" },
          ].map((c) => (
            <div key={c.label} className="rk-card px-4 py-3 flex items-center gap-3">
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${c.cls}`}><c.icon className="w-4.5 h-4.5" /></span>
              <span><span className="block text-lg font-extrabold text-[#0F172A] leading-none">{c.value}</span>
              <span className="block text-[11px] font-semibold text-[#64748B] mt-1">{c.label}</span></span>
            </div>
          ))}
        </div>

        {error && <div className="p-3 rounded-xl text-xs bg-red-50 border border-red-200 text-red-700">{error}</div>}
        {notice && <div className="p-3 rounded-xl text-xs bg-emerald-50 border border-emerald-200 text-emerald-800">{notice}</div>}

        {loading ? <div className="rk-card h-64 animate-pulse" /> : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            <section className="rk-card p-5">
              <h2 className="text-base font-extrabold text-[#0F172A] pb-3 border-b border-[#E2E8F0] mb-3 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#0091DA]" /> Notifikasi {unread > 0 && <span className="px-2 py-0.5 rounded-full bg-[#0091DA] text-white text-[11px] font-bold">{unread} baru</span>}
              </h2>
              {notifs.length === 0 ? <p className="text-xs text-[#64748B]">Belum ada notifikasi.</p> : (
                <div className="space-y-2">
                  {notifs.map((n) => (
                    <button key={n.id} type="button" onClick={() => markRead(n)}
                      className={`w-full text-left rounded-xl border p-3 cursor-pointer transition-colors ${n.isRead ? "border-[#E2E8F0] bg-white" : "border-[#B3E2FA] bg-[#F0F9FF] hover:bg-[#E6F5FC]"}`}>
                      <span className="flex items-center gap-1.5 text-xs font-extrabold text-[#0F172A]">
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#0091DA] shrink-0" />}{n.title}
                      </span>
                      <span className="block text-xs text-[#64748B] mt-0.5">{n.body}</span>
                      <span className="block text-[11px] text-[#94A3B8] mt-1">{fmtDate(n.createdAt)}{n.isRead ? "" : " • klik untuk tandai dibaca"}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="rk-card p-5 lg:col-span-2">
              <h2 className="text-base font-extrabold text-[#0F172A] pb-3 border-b border-[#E2E8F0] mb-3">Pengajuan KPR Masuk</h2>
              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <div className="flex flex-wrap gap-1.5">
                  {[["SEMUA", "Semua"], ["MENUNGGU_BANK", "Menunggu"], ["DISETUJUI", "Disetujui"], ["DITOLAK", "Ditolak"]].map(([v, label]) => (
                    <button key={v} type="button" onClick={() => setFilter(v)}
                      className={`px-3 py-1.5 rounded-full border text-[11px] font-bold cursor-pointer ${filter === v ? "bg-[#0091DA] text-white border-[#0091DA]" : "bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#B3E2FA]"}`}>{label}</button>
                  ))}
                </div>
                <label className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari member, proyek, unit..."
                    className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl pl-8 pr-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0091DA]" />
                </label>
              </div>
              {shown.length === 0 ? <p className="text-xs text-[#64748B]">{apps.length === 0 ? "Belum ada pengajuan KPR untuk bank Anda." : "Tidak ada pengajuan yang cocok dengan filter/pencarian."}</p> : (
                <div className="space-y-3">
                  {shown.map((a) => {
                    const st = STATUS[a.status] || { label: a.status, cls: "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]" };
                    const reviewable = a.status === "MENUNGGU_BANK";
                    return (
                      <article key={a.id} className="border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-extrabold text-[#0F172A]">{a.memberName || "Member"} <span className="text-xs font-semibold text-[#64748B]">{a.memberEmail}</span></h3>
                          <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                        </div>
                        <p className="text-xs text-[#64748B]">{a.projectName} — Unit {a.unitCode} ({a.unitTypeName}) • diajukan {fmtDate(a.createdAt)}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {(a.documents || []).length === 0 && <span className="text-xs text-[#94A3B8]">Tidak ada berkas terlampir.</span>}
                          {(a.documents || []).map((d, i) => (
                            <a key={i} href={d.fileUrl} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#B3E2FA] bg-[#F4F9FE] text-xs font-bold text-[#0091DA] hover:bg-[#E6F5FC]">
                              {d.fileUrl.startsWith("data:image") && <img src={d.fileUrl} alt={d.docType} className="w-6 h-6 rounded object-cover" />}
                              <FileText className="w-3.5 h-3.5" /> {DOC_LABEL[d.docType] || d.docType}
                            </a>
                          ))}
                        </div>
                        {a.reviewNote && !reviewable && <p className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2 text-[#0F172A]">Catatan review: {a.reviewNote}</p>}
                        {a.status === "DISETUJUI" && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {a.sp3kUrl ? (
                              <a href={a.sp3kUrl} target="_blank" rel="noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                                <FileText className="w-3.5 h-3.5" /> Lihat SP3K
                              </a>
                            ) : <span className="text-xs text-[#94A3B8]">SP3K belum diunggah.</span>}
                            <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#B3E2FA] bg-[#F4F9FE] text-xs font-bold text-[#0091DA] hover:bg-[#E6F5FC] ${busyId === a.id ? "opacity-60 pointer-events-none" : "cursor-pointer"}`}>
                              <Upload className="w-3.5 h-3.5" /> {busyId === a.id ? "Mengunggah..." : a.sp3kUrl ? "Ganti SP3K" : "Upload SP3K"}
                              <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="hidden"
                                onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) uploadSp3k(a, f); }} />
                            </label>
                            <span className="text-[11px] text-[#94A3B8]">Gambar/PDF maks 2 MB</span>
                          </div>
                        )}
                        {reviewable && (
                          <div className="space-y-2 pt-1">
                            <textarea value={notes[a.id] || ""} onChange={(e) => setNotes((s) => ({ ...s, [a.id]: e.target.value }))} rows={2}
                              placeholder="Catatan review (wajib bila menolak, opsional bila menyetujui)"
                              className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] w-full" />
                            <div className="flex flex-wrap gap-2 justify-end">
                              <button type="button" disabled={busyId === a.id} onClick={() => review(a, "REJECT")}
                                className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5">
                                <XCircle className="w-3.5 h-3.5" /> Tolak
                              </button>
                              <button type="button" disabled={busyId === a.id} onClick={() => review(a, "APPROVE")}
                                className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5" /> {busyId === a.id ? "Memproses..." : "Setujui KPR"}
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
