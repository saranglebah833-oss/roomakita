"use client";

import React, { useState } from "react";
import {
  BAND_CLS, BAND_LABEL, INSPECTION_COMPONENTS, conditionLabel, inspectionBand, inspectionTotal,
  type InspectionScores,
} from "@/lib/verification-rules";
import { ClipboardCheck, Loader2 } from "lucide-react";

export interface AdminProject {
  id: string; name: string; developerCompany: string; city: string; isVerified: boolean;
  eligibility: {
    eligible: boolean; missing: string[];
    latestInspection: { totalScore: number; band: string; inspectedAt: string } | null;
  };
}

const emptyScores = (): InspectionScores => ({
  dindingStruktur: 80, atapPlafon: 80, instalasiListrik: 80,
  instalasiAir: 80, pintuJendela: 80, drainase: 80,
});

export default function InspectionForm({ projects, onDone }: {
  projects: AdminProject[]; onDone: (msg: string) => void;
}) {
  const [projectId, setProjectId] = useState("");
  const [scores, setScores] = useState<InspectionScores>(emptyScores);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const total = inspectionTotal(scores);
  const band = inspectionBand(total);

  const submit = async () => {
    if (!projectId) return setError("Pilih proyek yang diinspeksi dulu.");
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/admin/inspections", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, ...scores, notes }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.errors ? Object.values(d.errors).join(" ") : d.error || "Gagal menyimpan inspeksi.");
      onDone(`Inspeksi tersimpan: skor ${d.inspection.totalScore}% (${BAND_LABEL[d.inspection.band as keyof typeof BAND_LABEL]}).`);
      setNotes("");
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <select value={projectId} onChange={(e) => setProjectId(e.target.value)}
          className="flex-1 px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]">
          <option value="">— Pilih proyek dari API —</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name} — {p.developerCompany} ({p.city})</option>
          ))}
        </select>
        <span className={`px-3 py-2 rounded-xl border text-xs font-extrabold num-tabular ${BAND_CLS[band]}`}>
          Skor {total}% • {BAND_LABEL[band]}
        </span>
      </div>
      {!projects.length && (
        <p className="text-xs text-[#64748B]">Belum ada proyek dari API. Developer harus upload proyek dulu di menu Manajemen Proyek.</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {INSPECTION_COMPONENTS.map((c) => (
          <div key={c.key} className="p-3 rounded-xl border border-[#DCEBF7] bg-[#F4F9FE]/60">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#0F172A]">{c.label}</label>
              <span className="text-[11px] font-bold text-[#64748B]">{conditionLabel(scores[c.key])}</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input type="range" min={0} max={100} value={scores[c.key]} aria-label={c.label}
                onChange={(e) => setScores({ ...scores, [c.key]: Number(e.target.value) })}
                className="flex-1 accent-[#0091DA]" />
              <input type="number" min={0} max={100} value={scores[c.key]} aria-label={`${c.label} skor`}
                onChange={(e) => setScores({ ...scores, [c.key]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) })}
                className="w-16 px-2 py-1.5 text-xs bg-white border border-[#DCEBF7] rounded-lg num-tabular focus:outline-none focus:border-[#0091DA]" />
              <span className="text-xs font-bold text-[#64748B]">%</span>
            </div>
          </div>
        ))}
      </div>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
        placeholder="Catatan inspeksi (opsional): temuan, rekomendasi perbaikan..."
        className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]" />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button type="button" disabled={busy || !projects.length} onClick={submit}
        className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ClipboardCheck className="w-3.5 h-3.5" />}
        Simpan Inspeksi
      </button>
      <p className="text-[11px] text-[#64748B]">
        Band: di bawah 50% merah, 50–70% kuning, di atas 70% hijau. Proyek hanya bisa diverifikasi bila inspeksi terakhir hijau dan dokumen developer lolos.
      </p>
    </div>
  );
}
