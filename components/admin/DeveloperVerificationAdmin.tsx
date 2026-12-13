"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import InspectionForm, { type AdminProject } from "@/components/admin/InspectionForm";
import {
  BAND_CLS, BAND_LABEL, DOC_STATUS_LABEL, VERIFICATION_DOCS, docLabel,
  type DocProgress, type DocStatus, type InspectionBand,
} from "@/lib/verification-rules";
import { Building2, Check, ClipboardCheck, ShieldCheck, X } from "lucide-react";

interface ApiDoc {
  docType: string; documentNumber: string | null; fileUrl: string | null;
  status: DocStatus; reviewNote: string | null;
}
interface ApiVerification {
  developerCompany: string; status: string; documents: ApiDoc[]; progress: DocProgress;
}

const STATUS_CLS: Record<DocStatus, string> = {
  BELUM_DIKIRIM: "bg-white text-[#64748B] border-[#E2E8F0]",
  MENUNGGU: "bg-amber-50 text-amber-700 border-amber-200",
  DISETUJUI: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  DITOLAK: "bg-red-50 text-red-700 border-red-200",
};

export default function DeveloperVerificationAdmin() {
  const { showToast } = useFavoriteModal();
  const [verifs, setVerifs] = useState<ApiVerification[]>([]);
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyKey, setBusyKey] = useState("");

  const load = useCallback(async () => {
    try {
      const [rv, rp] = await Promise.all([
        fetch("/api/admin/verification"), fetch("/api/admin/projects"),
      ]);
      const dv = await rv.json().catch(() => ({}));
      const dp = await rp.json().catch(() => ({}));
      if (!rv.ok) throw new Error(dv.error || "Gagal memuat verifikasi developer.");
      if (!rp.ok) throw new Error(dp.error || "Gagal memuat proyek API.");
      setVerifs(dv.verifications ?? []); setProjects(dp.projects ?? []);
    } catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const review = async (company: string, docType: string, approve: boolean) => {
    const key = `${company}:${docType}`;
    const note = (notes[key] ?? "").trim();
    if (!approve && !note) return setError(`Isi catatan penolakan untuk ${docLabel(docType)} dulu.`);
    setBusyKey(key); setError("");
    try {
      const r = await fetch("/api/admin/verification", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ developerCompany: company, docType, approve, note }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Gagal mereview dokumen.");
      showToast("Berhasil!", `${docLabel(docType)} ${approve ? "disetujui" : "ditolak"}.`);
      await load();
    } catch (e) { setError((e as Error).message); }
    setBusyKey("");
  };

  const verifyProject = async (p: AdminProject, isVerified: boolean) => {
    setBusyKey(p.id); setError("");
    try {
      const r = await fetch("/api/admin/projects", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: p.id, isVerified }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error([d.error, ...(d.missing ?? [])].filter(Boolean).join(" "));
      showToast("Berhasil!", `Proyek "${p.name}" ${isVerified ? "terverifikasi" : "verifikasinya dicabut"}.`);
      await load();
    } catch (e) { setError((e as Error).message); }
    setBusyKey("");
  };

  return (
    <div className="space-y-5">
      {error && <p className="text-xs text-red-600">{error}</p>}

      <section className="rk-card p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0091DA]" /> Verifikasi Developer (Data Nyata dari API)
        </h2>
        {!verifs.length && (
          <p className="text-xs text-[#64748B]">Belum ada developer yang mengirim dokumen. Developer mengunggah lewat menu Verifikasi Developer di dashboard mereka.</p>
        )}
        {verifs.map((v) => (
          <div key={v.developerCompany} className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0091DA]" /> {v.developerCompany}
              </h3>
              <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${v.progress.eligible
                ? "bg-emerald-50 text-[#16A34A] border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                {v.progress.approvedCount}/{v.progress.totalDocs} disetujui • {v.progress.eligible ? "LOLOS" : "BELUM LOLOS"}
              </span>
            </div>
            {!v.progress.eligible && <p className="text-[11px] text-[#64748B]">{v.progress.missing.join(" ")}</p>}
            <div className="space-y-2">
              {VERIFICATION_DOCS.map((def) => {
                const doc = v.documents.find((d) => d.docType === def.type);
                const status: DocStatus = doc?.status ?? "BELUM_DIKIRIM";
                const key = `${v.developerCompany}:${def.type}`;
                return (
                  <div key={def.type} className="p-3 rounded-xl border border-[#DCEBF7] bg-white space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F172A]">
                        {def.label}{def.core && <span className="ml-2 px-1.5 py-0.5 rounded bg-[#0091DA] text-white text-[9px] font-bold">INTI</span>}
                        {doc?.documentNumber && <span className="ml-2 font-medium text-[#64748B]">No. {doc.documentNumber}</span>}
                      </span>
                      <span className="flex items-center gap-2">
                        {doc?.fileUrl && (
                          <a href={doc.fileUrl} target="_blank" rel="noreferrer"
                            className="text-[11px] font-bold text-[#0091DA] underline">Lihat Dokumen</a>
                        )}
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_CLS[status]}`}>
                          {DOC_STATUS_LABEL[status]}
                        </span>
                      </span>
                    </div>
                    {doc && status !== "DISETUJUI" && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input value={notes[key] ?? ""} onChange={(e) => setNotes({ ...notes, [key]: e.target.value })}
                          placeholder="Catatan review (wajib bila menolak)"
                          className="flex-1 px-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]" />
                        <button type="button" disabled={busyKey === key} onClick={() => review(v.developerCompany, def.type, true)}
                          className="px-3 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60">
                          <Check className="w-3.5 h-3.5" /> Setujui
                        </button>
                        <button type="button" disabled={busyKey === key} onClick={() => review(v.developerCompany, def.type, false)}
                          className="px-3 py-2 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60">
                          <X className="w-3.5 h-3.5" /> Tolak
                        </button>
                      </div>
                    )}
                    {doc?.reviewNote && <p className="text-[11px] text-[#64748B]">Catatan admin: {doc.reviewNote}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="rk-card p-5 space-y-4">
        <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#0091DA]" /> Inspeksi Rumah & Verifikasi Proyek (API)
        </h2>
        <InspectionForm projects={projects} onDone={(msg) => { showToast("Berhasil!", msg); load(); }} />
        <div className="space-y-2">
          {projects.map((p) => {
            const insp = p.eligibility.latestInspection;
            return (
              <div key={p.id} className="p-3 rounded-xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="text-xs font-extrabold text-[#0F172A] truncate">
                    {p.name} <span className="font-medium text-[#64748B]">— {p.developerCompany}, {p.city}</span>
                  </p>
                  <p className="flex flex-wrap gap-1.5">
                    {insp ? (
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold num-tabular ${BAND_CLS[insp.band as InspectionBand]}`}>
                        Inspeksi {insp.totalScore}% • {BAND_LABEL[insp.band as InspectionBand]}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full border bg-white text-[#64748B] border-[#E2E8F0] text-[10px] font-bold">Belum Diinspeksi</span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${p.isVerified
                      ? "bg-emerald-50 text-[#16A34A] border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                      {p.isVerified ? "Proyek Terverifikasi" : "Belum Terverifikasi"}
                    </span>
                  </p>
                  {!p.isVerified && !p.eligibility.eligible &&
                    <p className="text-[11px] text-[#64748B]">Syarat kurang: {p.eligibility.missing.join(" ")}</p>}
                </div>
                {p.isVerified ? (
                  <button type="button" disabled={busyKey === p.id} onClick={() => verifyProject(p, false)}
                    className="px-3 py-2 rounded-xl bg-white border border-red-200 text-red-700 text-xs font-bold cursor-pointer disabled:opacity-60 shrink-0">
                    Cabut Verifikasi
                  </button>
                ) : (
                  <button type="button" disabled={busyKey === p.id || !p.eligibility.eligible}
                    title={p.eligibility.eligible ? "" : p.eligibility.missing.join(" ")}
                    onClick={() => verifyProject(p, true)}
                    className="rk-btn-primary text-white rounded-xl px-3 py-2 text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0">
                    Verifikasi Proyek
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
