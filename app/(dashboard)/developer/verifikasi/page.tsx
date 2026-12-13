"use client";

import React, { useEffect, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import {
  CORE_DOCS, DOC_STATUS_LABEL, MIN_APPROVED_DOCS, VERIFICATION_DOCS, docLabel,
  type DocProgress, type DocStatus,
} from "@/lib/verification-rules";
import { CheckCircle2, Clock, FileUp, Loader2, ShieldCheck, XCircle } from "lucide-react";

interface ApiDoc {
  docType: string; documentNumber: string | null; issuedAt: string | null;
  expiresAt: string | null; fileUrl: string | null; status: DocStatus;
  reviewNote: string | null; reviewedAt: string | null;
}
interface ApiVerification { developerCompany: string; status: string; documents: ApiDoc[]; progress: DocProgress }

const inputCls = "w-full px-3 py-2 text-xs bg-white border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]";
const STATUS_CLS: Record<DocStatus, string> = {
  BELUM_DIKIRIM: "bg-white text-[#64748B] border-[#E2E8F0]",
  MENUNGGU: "bg-amber-50 text-amber-700 border-amber-200",
  DISETUJUI: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  DITOLAK: "bg-red-50 text-red-700 border-red-200",
};
const MAX_FILE = 2 * 1024 * 1024;

export default function DeveloperVerifikasiPage() {
  const { showToast } = useFavoriteModal();
  const [verif, setVerif] = useState<ApiVerification | null>(null);
  const [progress, setProgress] = useState<DocProgress | null>(null);
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [openType, setOpenType] = useState("");
  const [form, setForm] = useState({ documentNumber: "", issuedAt: "", expiresAt: "", fileUrl: "" });
  const [busy, setBusy] = useState(false);

  const load = () => fetch("/api/developer/verification")
    .then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Gagal memuat verifikasi.");
      setVerif(d.verification); setProgress(d.progress); setCompany(d.developerCompany ?? "");
    })
    .catch((e: Error) => setError(e.message));
  useEffect(() => { load(); }, []);

  const docOf = (type: string) => verif?.documents.find((d) => d.docType === type);

  const pickFile = async (file: File) => {
    if (!/^(image\/|application\/pdf)/.test(file.type)) return setError(`"${file.name}" harus gambar atau PDF.`);
    if (file.size > MAX_FILE) return setError(`"${file.name}" lebih dari 2 MB. Kompres dulu ya.`);
    const url = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result)); r.onerror = () => reject(new Error("Gagal membaca file."));
      r.readAsDataURL(file);
    }).catch((e: Error) => { setError(e.message); return ""; });
    if (url) setForm((f) => ({ ...f, fileUrl: url }));
  };

  const submit = async (docType: string) => {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/developer/verification", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docType, ...form }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.errors ? Object.values(d.errors).join(" ") : d.error || "Gagal mengirim dokumen.");
      setVerif(d.verification); setProgress(d.verification.progress); setOpenType("");
      showToast("Terkirim!", `Dokumen ${docLabel(docType)} menunggu review admin.`);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0091DA]" /> Verifikasi Developer
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            {company || "Perusahaan Anda"} — unggah dokumen legalitas. Syarat lolos: minimal {MIN_APPROVED_DOCS} dari {VERIFICATION_DOCS.length} dokumen disetujui admin,
            dan dokumen inti wajib disetujui: {CORE_DOCS.map(docLabel).join(", ")}.
          </p>
          {progress && (
            <div className="mt-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                <span>{progress.approvedCount}/{progress.totalDocs} dokumen disetujui (minimal {progress.minApproved})</span>
                <span className={progress.eligible ? "text-[#16A34A]" : "text-amber-700"}>
                  {progress.eligible ? "Lolos Verifikasi Developer" : "Belum Lolos"}
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#E6F5FC] overflow-hidden">
                <div className={`h-full rounded-full ${progress.eligible ? "bg-[#16A34A]" : "bg-[#0091DA]"}`}
                  style={{ width: `${Math.min(100, (progress.approvedCount / progress.totalDocs) * 100)}%` }} />
              </div>
              {!progress.eligible && <p className="text-[11px] text-[#64748B]">{progress.missing.join(" ")}</p>}
            </div>
          )}
        </header>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <section className="rk-card p-5 space-y-3">
          {VERIFICATION_DOCS.map((def, i) => {
            const doc = docOf(def.type);
            const status: DocStatus = doc?.status ?? "BELUM_DIKIRIM";
            const open = openType === def.type;
            return (
              <div key={def.type} className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-[#0F172A]">
                      {i + 1}. {def.label}
                      {def.core && <span className="ml-2 px-2 py-0.5 rounded-full bg-[#0091DA] text-white text-[10px] font-bold">INTI WAJIB</span>}
                    </h3>
                    <p className="text-xs text-[#64748B]">{def.description}</p>
                    {doc?.documentNumber && <p className="text-[11px] text-[#64748B]">Nomor: {doc.documentNumber}</p>}
                    {status === "DITOLAK" && doc?.reviewNote &&
                      <p className="text-[11px] text-red-700 flex items-center gap-1"><XCircle className="w-3 h-3" /> Ditolak: {doc.reviewNote}</p>}
                    {status === "DISETUJUI" &&
                      <p className="text-[11px] text-[#16A34A] flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Disetujui admin{doc?.reviewNote ? `: ${doc.reviewNote}` : ""}</p>}
                    {status === "MENUNGGU" &&
                      <p className="text-[11px] text-amber-700 flex items-center gap-1"><Clock className="w-3 h-3" /> Menunggu review admin</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${STATUS_CLS[status]}`}>{DOC_STATUS_LABEL[status]}</span>
                    {status !== "DISETUJUI" && (
                      <button type="button" onClick={() => {
                        setOpenType(open ? "" : def.type);
                        setForm({ documentNumber: doc?.documentNumber ?? "", issuedAt: doc?.issuedAt?.slice(0, 10) ?? "",
                          expiresAt: doc?.expiresAt?.slice(0, 10) ?? "", fileUrl: doc?.fileUrl ?? "" });
                      }} className="rk-btn-primary text-white rounded-xl px-3 py-2 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                        <FileUp className="w-3.5 h-3.5" /> {doc ? "Kirim Ulang" : "Unggah"}
                      </button>
                    )}
                  </div>
                </div>
                {open && (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2 pt-1">
                    <input className={inputCls} placeholder="Nomor dokumen (opsional)" value={form.documentNumber}
                      onChange={(e) => setForm({ ...form, documentNumber: e.target.value })} />
                    <input className={inputCls} type="date" aria-label="Tanggal terbit" value={form.issuedAt}
                      onChange={(e) => setForm({ ...form, issuedAt: e.target.value })} />
                    <input className={inputCls} type="date" aria-label="Berlaku sampai" value={form.expiresAt}
                      onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
                    <div className="flex items-center gap-2">
                      <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold cursor-pointer whitespace-nowrap">
                        Pilih File
                        <input type="file" accept="image/*,application/pdf" className="hidden"
                          onChange={(e) => e.target.files?.[0] && pickFile(e.target.files[0])} />
                      </label>
                      {form.fileUrl?.startsWith("data:image") &&
                        <img src={form.fileUrl} alt="Preview dokumen" className="w-14 h-10 rounded-lg object-cover border border-[#DCEBF7]" />}
                      {form.fileUrl?.startsWith("data:application/pdf") && <span className="text-[11px] font-bold text-[#0091DA]">PDF siap</span>}
                    </div>
                    <input className={`${inputCls} md:col-span-3`} placeholder="atau tempel URL dokumen (https://...)"
                      value={form.fileUrl.startsWith("data:") ? "" : form.fileUrl}
                      onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} />
                    <button type="button" disabled={busy} onClick={() => submit(def.type)}
                      className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60">
                      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null} Kirim Dokumen
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
    </AuthGuard>
  );
}
