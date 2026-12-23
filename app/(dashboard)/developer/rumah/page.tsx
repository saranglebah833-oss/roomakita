"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { formatRupiah } from "@/lib/format";
import { Home, ImagePlus, Loader2, Map as MapIcon, Plus, X } from "lucide-react";

interface UnitType { id: string; name: string; price: number; landArea: number; buildingArea: number; bedrooms: number; bathrooms: number; totalStock: number; availableStock: number }
interface Project { id: string; name: string; developerCompany: string; isVerified: boolean; siteplanImage: string | null; unitTypes: UnitType[] }
type UnitStatus = "TERSEDIA" | "TERBOOKING" | "PROSES_BANK" | "SP3K" | "AKAD" | "TERJUAL" | "RUMAH_CONTOH";
interface Unit { id: string; projectId: string; unitTypeId: string; unitTypeName: string; code: string; status: UnitStatus; priceOverride: number | null; description: string | null; denahImages: string[]; photoImages: string[] }

const inputCls = "w-full px-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]";
const labelCls = "block text-[11px] font-bold text-[#475569] mb-1";
const MAX_FILE = 2 * 1024 * 1024;
const STATUS: Record<UnitStatus, [string, string]> = {
  TERSEDIA: ["Tersedia", "bg-emerald-50 text-[#16A34A] border-emerald-200"],
  TERBOOKING: ["Booking", "bg-amber-50 text-amber-700 border-amber-200"],
  SP3K: ["SP3K", "bg-[#E6F5FC] text-[#0091DA] border-[#DCEBF7]"],
  AKAD: ["Akad", "bg-violet-50 text-violet-700 border-violet-200"],
  TERJUAL: ["Terjual", "bg-red-50 text-red-700 border-red-200"],
  RUMAH_CONTOH: ["Rumah Contoh", "bg-rose-50 text-rose-700 border-rose-200"],
  PROSES_BANK: ["Proses Bank", "bg-[#E6F5FC] text-[#0091DA] border-[#DCEBF7]"],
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

function MultiImages({ label, values, onChange, onError }: { label: string; values: string[]; onChange: (v: string[]) => void; onError: (m: string) => void }) {
  const [url, setUrl] = useState("");
  return (
    <Field label={`${label} (${values.length}/10, maks. 2 MB/foto)`}>
      <div className="flex flex-wrap items-center gap-2">
        {values.map((v, i) => (
          <span key={i} className="relative">
            <img src={v} alt={`${label} ${i + 1}`} className="w-16 h-11 rounded-lg object-cover border border-[#DCEBF7]" />
            <button type="button" aria-label={`Hapus ${label} ${i + 1}`} onClick={() => onChange(values.filter((_, j) => j !== i))}
              className="absolute -top-1.5 -right-1.5 bg-white border border-[#E2E8F0] rounded-full p-0.5 cursor-pointer"><X className="w-3 h-3" /></button>
          </span>
        ))}
        {values.length < 10 && (
          <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
            <ImagePlus className="w-3.5 h-3.5" /> Upload
            <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden" onChange={async (e) => {
              try {
                const files = [...(e.target.files ?? [])].slice(0, 10 - values.length);
                onChange([...values, ...(await Promise.all(files.map(fileToDataUrl)))]);
              } catch (err) { onError((err as Error).message); }
              e.target.value = "";
            }} />
          </label>
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <input className={inputCls} placeholder="atau tempel URL gambar https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="button" disabled={!url.trim() || values.length >= 10} onClick={() => { onChange([...values, url.trim()]); setUrl(""); }}
          className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0">Tambah URL</button>
      </div>
    </Field>
  );
}

export default function DeveloperRumahPage() {
  const { showToast } = useFavoriteModal();
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [error, setError] = useState("");
  const [siteplan, setSiteplan] = useState("");
  const [busy, setBusy] = useState<"" | "siteplan" | "unit">("");
  const [mode, setMode] = useState<"satuan" | "massal">("satuan");
  const [f, setF] = useState({ unitTypeId: "", code: "", codePrefix: "A", codeFrom: "1", codeTo: "10", priceOverride: "", description: "" });
  const [denah, setDenah] = useState<string[]>([]);
  const [photos, setPhotos] = useState<string[]>([]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((p) => ({ ...p, [k]: e.target.value }));
  const project = projects.find((p) => p.id === projectId);
  const unitType = project?.unitTypes.find((u) => u.id === f.unitTypeId);

  useEffect(() => {
    api<{ projects: Project[] }>("/api/developer/projects")
      .then((d) => { setProjects(d.projects ?? []); setProjectId(d.projects?.[0]?.id ?? ""); })
      .catch((e: Error) => setError(e.message)).finally(() => setLoading(false));
  }, []);
  const loadUnits = useCallback((id: string) => {
    if (!id) return setUnits([]);
    setUnitsLoading(true);
    api<{ units: Unit[] }>(`/api/developer/units?projectId=${encodeURIComponent(id)}`)
      .then((d) => setUnits(d.units ?? [])).catch((e: Error) => setError(e.message)).finally(() => setUnitsLoading(false));
  }, []);
  useEffect(() => {
    if (!project) return;
    setSiteplan(project.siteplanImage ?? "");
    setF((p) => ({ ...p, unitTypeId: project.unitTypes[0]?.id ?? "" }));
    loadUnits(project.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  async function saveSiteplan() {
    if (!project || !siteplan.trim()) return setError("Pilih file atau isi URL foto siteplan dulu.");
    setBusy("siteplan"); setError("");
    try {
      const d = await api<{ project: Partial<Project> }>("/api/developer/projects",
        { method: "PATCH", body: JSON.stringify({ id: project.id, siteplanImage: siteplan.trim() }) });
      setProjects((prev) => prev.map((p) => p.id === project.id ? { ...p, ...d.project, unitTypes: d.project.unitTypes ?? p.unitTypes } : p));
      showToast("Berhasil!", `Foto siteplan "${project.name}" tersimpan.`);
    } catch (e) { setError((e as Error).message); }
    setBusy("");
  }
  async function submitUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return setError("Pilih perumahan dulu.");
    if (!f.unitTypeId) return setError("Pilih tipe/kategori rumah dulu.");
    const from = Number(f.codeFrom), to = Number(f.codeTo);
    if (mode === "satuan" && !f.code.trim()) return setError("Isi kode unit, mis. A1.");
    if (mode === "massal" && (!f.codePrefix.trim() || !Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from))
      return setError("Mode massal: isi awalan kode dan rentang nomor yang benar (dari ≤ sampai).");
    if (mode === "massal" && to - from + 1 > 200) return setError("Sekali tambah massal maksimal 200 unit.");
    if (f.priceOverride && Number(f.priceOverride) < 0) return setError("Harga tidak boleh negatif.");
    setBusy("unit"); setError("");
    try {
      const d = await api<{ units: Unit[] }>("/api/developer/units", { method: "POST", body: JSON.stringify({
        projectId: project.id, unitTypeId: f.unitTypeId,
        ...(mode === "satuan" ? { code: f.code.trim() } : { codePrefix: f.codePrefix.trim(), codeFrom: from, codeTo: to }),
        ...(f.priceOverride ? { priceOverride: Number(f.priceOverride) } : {}),
        ...(f.description.trim() ? { description: f.description.trim() } : {}),
        denahImages: denah, photoImages: photos,
      }) });
      setUnits((prev) => [...(d.units ?? []), ...prev]);
      setF((p) => ({ ...p, code: "", priceOverride: "", description: "" })); setDenah([]); setPhotos([]);
      showToast("Berhasil!", `${d.units?.length ?? 0} unit ditambahkan ke "${project.name}".`);
    } catch (err) { setError((err as Error).message); }
    setBusy("");
  }
  const priceOf = (u: Unit) => u.priceOverride ?? project?.unitTypes.find((t) => t.id === u.unitTypeId)?.price ?? 0;
  const spin = <Loader2 className="w-3.5 h-3.5 animate-spin" />;

  return (
    <AuthGuard allowedRoles={["DEVELOPER", "ADMIN"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight flex items-center gap-2">
            <Home className="w-5 h-5 text-[#0091DA]" /> Upload Rumah / Unit</h1>
          <p className="text-xs text-[#64748B] mt-0.5">Tanpa menggambar: pilih perumahan, pasang foto siteplan, lalu tambah unit per tipe — satuan atau massal (mis. A1–A10).</p>
        </header>
        {error && <p className="text-xs text-red-600 rounded-xl border border-red-200 bg-red-50 px-4 py-3">{error}</p>}
        {loading && <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5">{spin} Memuat perumahan…</p>}
        {!loading && !projects.length && (
          <section className="rk-card p-5 space-y-2">
            <p className="text-xs text-[#64748B]">Belum ada perumahan. Upload perumahan + tipe rumah dulu, baru tambahkan unit di sini.</p>
            <Link href="/developer/proyek" className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Ke Manajemen Proyek</Link>
          </section>
        )}
        {!!projects.length && (<>
          <section className="rk-card p-5 space-y-4">
            <Field label="1. Pilih Perumahan">
              <select className={inputCls} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}{p.developerCompany ? ` — ${p.developerCompany}` : ""}{p.isVerified ? "" : " (menunggu verifikasi)"}</option>)}
              </select>
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className={labelCls}>Foto Siteplan {project ? `"${project.name}"` : ""}</span>
                {siteplan
                  ? <img src={siteplan} alt="Foto siteplan proyek" className="w-full h-52 rounded-xl object-cover border border-[#DCEBF7]" />
                  : <div className="w-full h-52 rounded-xl border border-dashed border-[#DCEBF7] bg-[#F4F9FE] flex flex-col items-center justify-center gap-1 text-[#64748B]">
                      <MapIcon className="w-7 h-7 text-[#0091DA]" /><p className="text-xs">Belum ada foto siteplan</p></div>}
              </div>
              <div className="space-y-2">
                <span className={labelCls}>2. Upload / Ganti Foto Siteplan (maks. 2 MB)</span>
                <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" /> Pilih File Gambar
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) try { setSiteplan(await fileToDataUrl(file)); setError(""); } catch (err) { setError((err as Error).message); }
                    e.target.value = "";
                  }} />
                </label>
                <input className={inputCls} placeholder="atau tempel URL foto siteplan https://…"
                  value={siteplan.startsWith("data:") ? "" : siteplan} onChange={(e) => setSiteplan(e.target.value)} />
                <button type="button" disabled={busy === "siteplan" || !siteplan.trim()} onClick={saveSiteplan}
                  className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
                  {busy === "siteplan" && spin}{busy === "siteplan" ? "Menyimpan…" : "Simpan Foto Siteplan"}</button>
                <p className="text-[11px] text-[#64748B]">Foto ini yang dilihat pembeli sebagai denah kawasan — tidak perlu menggambar siteplan digital.</p>
              </div>
            </div>
          </section>

          <form onSubmit={submitUnit} className="rk-card p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0F172A]">3. Tambah Unit Rumah</h2>
            {!project?.unitTypes.length ? (
              <p className="text-xs text-[#64748B]">Perumahan ini belum punya tipe/kategori rumah. Tambahkan tipe di{" "}
                <Link href="/developer/proyek" className="font-bold text-[#0091DA]">Manajemen Proyek</Link> dulu.</p>
            ) : (<>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Tipe / Kategori Rumah *">
                  <select className={inputCls} value={f.unitTypeId} onChange={set("unitTypeId")}>
                    {project.unitTypes.map((u) => <option key={u.id} value={u.id}>
                      {u.name} — {formatRupiah(u.price)} • LT {u.landArea}/LB {u.buildingArea} m² • {u.bedrooms} KT/{u.bathrooms} KM • stok {u.availableStock}/{u.totalStock}</option>)}
                  </select>
                </Field>
                <Field label="Cara Tambah">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7]">
                    {(["satuan", "massal"] as const).map((m) => (
                      <button key={m} type="button" onClick={() => setMode(m)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer capitalize ${mode === m ? "bg-[#0091DA] text-white" : "text-[#64748B]"}`}>{m}</button>
                    ))}
                  </div>
                </Field>
              </div>
              {mode === "satuan" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label="Kode Unit *"><input className={inputCls} value={f.code} onChange={set("code")} placeholder="A1" /></Field>
                  <Field label={`Harga Unit (Rp, opsional${unitType ? ` — kosong = harga tipe ${formatRupiah(unitType.price)}` : ""})`}>
                    <input type="number" min={0} className={inputCls} value={f.priceOverride} onChange={set("priceOverride")} placeholder="480000000" /></Field>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Field label="Awalan Kode *"><input className={inputCls} value={f.codePrefix} onChange={set("codePrefix")} placeholder="A" /></Field>
                  <Field label="Nomor Dari *"><input type="number" min={0} className={inputCls} value={f.codeFrom} onChange={set("codeFrom")} /></Field>
                  <Field label="Nomor Sampai *"><input type="number" min={0} className={inputCls} value={f.codeTo} onChange={set("codeTo")} /></Field>
                  <Field label="Harga/Unit (Rp, opsional)"><input type="number" min={0} className={inputCls} value={f.priceOverride} onChange={set("priceOverride")} placeholder="480000000" /></Field>
                  <p className="col-span-2 md:col-span-4 text-[11px] text-[#64748B]">
                    Akan dibuat unit {f.codePrefix || "A"}{f.codeFrom || "?"} sampai {f.codePrefix || "A"}{f.codeTo || "?"} dengan tipe, harga, deskripsi, dan foto yang sama.</p>
                </div>
              )}
              <Field label="Deskripsi Unit (opsional)">
                <textarea rows={2} className={inputCls} value={f.description} onChange={set("description")} placeholder="Posisi hook, dekat taman, siap huni…" /></Field>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <MultiImages label="Foto Denah" values={denah} onChange={setDenah} onError={setError} />
                <MultiImages label="Foto Rumah" values={photos} onChange={setPhotos} onError={setError} />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={busy === "unit"}
                  className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60">
                  {busy === "unit" ? spin : <Plus className="w-3.5 h-3.5" />}{busy === "unit" ? "Menambahkan…" : mode === "massal" ? "Tambah Unit Massal" : "Tambah Unit"}</button>
              </div>
            </>)}
          </form>

          <section className="rk-card p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Unit {project ? `"${project.name}"` : ""} ({units.length})</h2>
            <p className="text-[11px] text-[#64748B]">Status unit hanya ditampilkan di sini dan tidak bisa diubah manual oleh developer — status berubah otomatis oleh sistem saat unit dibooking, masuk proses bank/KPR, atau terjual.</p>
            {unitsLoading && <p className="text-xs text-[#64748B] inline-flex items-center gap-1.5">{spin} Memuat unit…</p>}
            {!unitsLoading && !units.length && <p className="text-xs text-[#64748B]">Belum ada unit di perumahan ini. Tambahkan lewat form di atas.</p>}
            <div className="space-y-2">
              {units.map((u) => {
                const [label, cls] = STATUS[u.status] ?? [u.status, "bg-white text-[#64748B] border-[#E2E8F0]"];
                const thumb = u.photoImages?.[0] || u.denahImages?.[0];
                return (
                  <div key={u.id} className="p-3 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {thumb
                        ? <img src={thumb} alt={`Unit ${u.code}`} className="w-16 h-11 rounded-lg object-cover border border-[#DCEBF7] shrink-0" />
                        : <div className="w-16 h-11 rounded-lg border border-[#DCEBF7] bg-white shrink-0 flex items-center justify-center"><Home className="w-4 h-4 text-[#0091DA]" /></div>}
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#0F172A] truncate">Unit {u.code} <span className="font-bold text-[#64748B]">• {u.unitTypeName}</span></p>
                        <p className="text-xs font-bold text-[#0091DA] num-tabular">{formatRupiah(priceOf(u))}{u.priceOverride ? " (harga khusus unit)" : ""}</p>
                        {u.description && <p className="text-[11px] text-[#64748B] truncate">{u.description}</p>}
                      </div>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold shrink-0 ${cls}`}>{label}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </>)}
      </div>
    </AuthGuard>
  );
}
