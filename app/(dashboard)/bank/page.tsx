"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession } from "@/lib/auth";
import { Bell, CheckCircle2, FileText, Landmark, XCircle } from "lucide-react";

type Application = { id: string; projectName?: string; unitCode?: string; unitTypeName?: string; bankName?: string | null;
  memberName?: string; memberEmail?: string; status: string; documents: { docType: string; fileUrl: string }[];
  reviewNote?: string | null; createdAt: string };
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
  const pending = apps.filter((a) => a.status === "MENUNGGU_BANK").length;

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
              {apps.length === 0 ? <p className="text-xs text-[#64748B]">Belum ada pengajuan KPR untuk bank Anda.</p> : (
                <div className="space-y-3">
                  {apps.map((a) => {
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
