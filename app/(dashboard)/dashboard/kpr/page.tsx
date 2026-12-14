"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { formatRupiah } from "@/lib/format";
import { CheckCircle2, FileUp, Home, Landmark } from "lucide-react";

type Unit = { id: string; unitTypeId: string; unitTypeName?: string; code: string; status: string; priceOverride?: number | null };
type Project = { id: string; name: string; developerCompany?: string; city?: string; address?: string; coverImage?: string | null; bookingFee?: number | null;
  unitTypes: { id: string; name: string; price: number; landArea?: number; buildingArea?: number; bedrooms?: number; bathrooms?: number }[]; units: Unit[] };
type Application = { id: string; projectName?: string; unitCode?: string; unitTypeName?: string; bankName?: string | null; status: string;
  documents: { docType: string; fileUrl: string }[]; reviewNote?: string | null; createdAt: string };

const DOCS: { type: string; label: string; required: boolean }[] = [
  { type: "KTP", label: "KTP", required: true }, { type: "KK", label: "Kartu Keluarga (KK)", required: true },
  { type: "NPWP", label: "NPWP", required: true }, { type: "SLIP_GAJI", label: "Slip Gaji", required: true },
  { type: "REKENING_KORAN", label: "Rekening Koran", required: true }, { type: "PENDUKUNG", label: "Dokumen Pendukung (opsional)", required: false },
];
const STATUS: Record<string, { label: string; cls: string }> = {
  BOOKING: { label: "Booking — Lengkapi Berkas", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  MENUNGGU_BANK: { label: "Menunggu Review Bank", cls: "bg-[#E6F5FC] text-[#0091DA] border-[#B3E2FA]" },
  DISETUJUI: { label: "KPR Disetujui", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  DITOLAK: { label: "Ditolak Bank", cls: "bg-red-50 text-red-700 border-red-200" },
};
const STEPS = ["Pilih Unit", "Booking", "Berkas", "Pilih Bank", "Kirim"];
const errMsg = (j: any, fb: string) =>
  j?.error || (Array.isArray(j?.errors) ? j.errors.join(", ") : j?.errors && typeof j.errors === "object" ? Object.values(j.errors).flat().join(", ") : j?.errors) || fb;
const inputCls = "text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] w-full";

export default function KprMemberPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [banks, setBanks] = useState<{ id: string; name: string }[]>([]);
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedUnit, setSelectedUnit] = useState<{ project: Project; unit: Unit; price: number } | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null); // pengajuan BOOKING yang sedang dilengkapi
  const [docs, setDocs] = useState<Record<string, string>>({});
  const [bankId, setBankId] = useState("");

  const load = useCallback(async () => {
    try {
      const [p, b, a] = await Promise.all(["/api/public/projects", "/api/banks", "/api/member/kpr"].map((u) => fetch(u, { cache: "no-store" })));
      const [pj, bj, aj] = await Promise.all([p, b, a].map((r) => r.json().catch(() => ({}))));
      if (!p.ok) throw new Error(errMsg(pj, "Gagal memuat proyek."));
      if (!a.ok) throw new Error(errMsg(aj, "Gagal memuat pengajuan KPR."));
      setProjects(pj.projects || []); setBanks(bj.banks || []); setApps(aj.applications || []);
    } catch (e: any) { setError(e.message || "Terjadi kesalahan jaringan."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const active = apps.find((a) => a.id === activeId && a.status === "BOOKING") || apps.find((a) => a.status === "BOOKING") || null;
  const step = active ? 2 : selectedUnit ? 1 : 0; // indeks langkah aktif (Berkas/Pilih Bank/Kirim satu form)
  const missingDocs = DOCS.filter((d) => d.required && !docs[d.type]?.trim());

  const available = useMemo(() => projects.map((project) => ({
    project,
    units: (project.units || []).filter((u) => u.status === "TERSEDIA").map((unit) => {
      const t = project.unitTypes?.find((x) => x.id === unit.unitTypeId);
      return { unit, type: t, price: unit.priceOverride ?? t?.price ?? 0 };
    }),
  })).filter((x) => x.units.length > 0), [projects]);

  async function booking() {
    if (!selectedUnit) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const res = await fetch("/api/member/kpr", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ unitId: selectedUnit.unit.id }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 409) { setSelectedUnit(null); await load(); throw new Error("Maaf, unit ini baru saja dibooking member lain. Daftar unit sudah diperbarui — silakan pilih unit lain."); }
        throw new Error(errMsg(json, "Gagal melakukan booking."));
      }
      setActiveId(json.application?.id || null); setSelectedUnit(null); setDocs({}); setBankId("");
      setNotice("Booking berhasil! Unit terkunci untuk Anda. Lanjut lengkapi berkas dan pilih bank di bawah.");
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }

  function onFile(docType: string, file: File | undefined) {
    if (!file) return;
    if (!/^(image\/|application\/pdf)/.test(file.type)) return setError("Berkas harus berupa gambar atau PDF.");
    if (file.size > 2 * 1024 * 1024) return setError(`Berkas ${docType} melebihi 2MB. Kompres dulu ya.`);
    const reader = new FileReader();
    reader.onload = () => { setError(""); setDocs((d) => ({ ...d, [docType]: String(reader.result) })); };
    reader.readAsDataURL(file);
  }

  async function submit() {
    if (!active) return;
    if (missingDocs.length) return setError(`Berkas wajib belum lengkap: ${missingDocs.map((d) => d.label).join(", ")}.`);
    if (!bankId) return setError("Pilih bank tujuan KPR dulu.");
    setBusy(true); setError(""); setNotice("");
    try {
      const documents = DOCS.filter((d) => docs[d.type]?.trim()).map((d) => ({ docType: d.type, fileUrl: docs[d.type].trim() }));
      const res = await fetch("/api/member/kpr", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: active.id, bankId, documents }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(errMsg(json, "Gagal mengirim pengajuan KPR."));
      setActiveId(null); setDocs({}); setBankId("");
      setNotice("Pengajuan KPR terkirim ke bank. Pantau statusnya di daftar pengajuan saya.");
      await load();
    } catch (e: any) { setError(e.message); }
    finally { setBusy(false); }
  }

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2"><Landmark className="w-5 h-5 text-[#0091DA]" /> Pengajuan KPR</h1>
          <p className="text-xs text-[#64748B] mt-0.5">Booking unit, lengkapi berkas, lalu kirim ke bank pilihan Anda.</p>
          <ol className="flex flex-wrap gap-1.5 mt-3">
            {STEPS.map((s, i) => (
              <li key={s} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${i < step ? "bg-emerald-50 text-emerald-700 border-emerald-200" : i === step || active ? "bg-[#E6F5FC] text-[#0091DA] border-[#B3E2FA]" : "bg-white text-[#64748B] border-[#E2E8F0]"}`}>
                {i + 1}. {s}
              </li>
            ))}
          </ol>
        </header>

        {error && <div className="p-3 rounded-xl text-xs bg-red-50 border border-red-200 text-red-700">{error}</div>}
        {notice && <div className="p-3 rounded-xl text-xs bg-emerald-50 border border-emerald-200 text-emerald-800">{notice}</div>}

        {loading ? <div className="rk-card h-64 animate-pulse" /> : (<>
          {active ? (
            <section className="rk-card p-5 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">Lengkapi Berkas & Pilih Bank</h2>
                <p className="text-xs text-[#64748B] mt-0.5">Booking aktif: <b className="text-[#0F172A]">{active.projectName}</b> • Unit {active.unitCode} ({active.unitTypeName}). Upload gambar/PDF maks 2MB, atau tempel URL berkas.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {DOCS.map((d) => (
                  <div key={d.type} className="border border-[#E2E8F0] rounded-xl p-3 space-y-2">
                    <label className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                      {docs[d.type] ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <FileUp className="w-4 h-4 text-[#0091DA]" />}
                      {d.label}{d.required && <span className="text-red-500">*</span>}
                    </label>
                    <input type="file" accept="image/*,application/pdf" onChange={(e) => onFile(d.type, e.target.files?.[0])} className="text-xs text-[#64748B] w-full" />
                    <input type="url" placeholder="atau tempel URL berkas (https://...)" value={docs[d.type]?.startsWith("data:") ? "" : docs[d.type] || ""}
                      onChange={(e) => setDocs((s) => ({ ...s, [d.type]: e.target.value }))} className={inputCls} />
                    {docs[d.type]?.startsWith("data:") && <p className="text-[11px] text-emerald-700 font-semibold">Berkas terunggah ✓</p>}
                  </div>
                ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <label className="text-xs font-bold text-[#0F172A]">Bank Tujuan KPR *</label>
                  <select value={bankId} onChange={(e) => setBankId(e.target.value)} className={inputCls}>
                    <option value="">-- Pilih bank --</option>
                    {banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <button type="button" disabled={busy} onClick={submit} className="rk-btn-primary text-white rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60">
                  {busy ? "Mengirim..." : "Kirim Pengajuan ke Bank"}
                </button>
              </div>
              {missingDocs.length > 0 && <p className="text-[11px] text-[#64748B]">Masih kurang: {missingDocs.map((d) => d.label).join(", ")}</p>}
            </section>
          ) : (
            <section className="rk-card p-5 space-y-4">
              <h2 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2"><Home className="w-4 h-4 text-[#0091DA]" /> Pilih Unit Tersedia</h2>
              {available.length === 0 && <p className="text-xs text-[#64748B]">Belum ada unit tersedia dari proyek terverifikasi saat ini.</p>}
              {available.map(({ project, units }) => (
                <div key={project.id} className="border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                  <div className="flex gap-3 items-center">
                    {project.coverImage && <img src={project.coverImage} alt={project.name} className="w-16 h-12 rounded-xl object-cover border border-[#E2E8F0]" />}
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[#0F172A]">{project.name}</h3>
                      <p className="text-xs text-[#64748B]">{[project.developerCompany, project.city, project.address].filter(Boolean).join(" • ")}</p>
                      {project.bookingFee != null && <p className="text-xs text-[#64748B]">Biaya booking: <b className="text-[#0F172A]">{formatRupiah(project.bookingFee)}</b></p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {units.map(({ unit, type, price }) => {
                      const picked = selectedUnit?.unit.id === unit.id;
                      return (
                        <button key={unit.id} type="button" onClick={() => setSelectedUnit({ project, unit, price })}
                          className={`text-left rounded-xl border p-3 cursor-pointer transition-colors ${picked ? "border-[#0091DA] bg-[#E6F5FC]" : "border-[#E2E8F0] hover:border-[#B3E2FA]"}`}>
                          <span className="text-xs font-extrabold text-[#0F172A]">Unit {unit.code}</span>
                          <span className="block text-xs text-[#64748B] mt-0.5">{unit.unitTypeName || type?.name}{type ? ` • LT ${type.landArea ?? "-"}m² / LB ${type.buildingArea ?? "-"}m² • ${type.bedrooms ?? "-"} KT / ${type.bathrooms ?? "-"} KM` : ""}</span>
                          <span className="block text-xs font-bold text-[#0091DA] mt-1">{formatRupiah(price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {selectedUnit && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F0F9FF] border border-[#B3E2FA] rounded-xl p-4">
                  <p className="text-xs text-[#0F172A]">Unit terpilih: <b>{selectedUnit.project.name} — Unit {selectedUnit.unit.code}</b> ({formatRupiah(selectedUnit.price)}). Booking mengunci unit ini untuk Anda.</p>
                  <button type="button" disabled={busy} onClick={booking} className="rk-btn-primary text-white rounded-xl px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60 shrink-0">
                    {busy ? "Memproses..." : "Booking Unit Ini"}
                  </button>
                </div>
              )}
            </section>
          )}

          <section className="rk-card p-5">
            <h2 className="text-base font-extrabold text-[#0F172A] pb-3 border-b border-[#E2E8F0] mb-3">Pengajuan Saya</h2>
            {apps.length === 0 ? <p className="text-xs text-[#64748B]">Belum ada pengajuan KPR.</p> : (
              <div className="space-y-3">
                {apps.map((a) => {
                  const st = STATUS[a.status] || { label: a.status, cls: "bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]" };
                  return (
                    <article key={a.id} className="border border-[#E2E8F0] rounded-xl p-4 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-[#0F172A]">{a.projectName} — Unit {a.unitCode} <span className="text-xs font-semibold text-[#64748B]">({a.unitTypeName})</span></h3>
                        <span className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${st.cls}`}>{st.label}</span>
                      </div>
                      <p className="text-xs text-[#64748B]">{a.bankName ? `Bank: ${a.bankName} • ` : ""}Diajukan {new Date(a.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} • {a.documents?.length || 0} berkas terlampir</p>
                      {a.reviewNote && <p className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2 text-[#0F172A]">Catatan bank: {a.reviewNote}</p>}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>)}
      </div>
    </AuthGuard>
  );
}
