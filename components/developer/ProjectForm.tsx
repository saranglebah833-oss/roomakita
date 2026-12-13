"use client";

import React, { useState } from "react";
import { Building2, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";

export interface ApiUnitType {
  id: string; name: string; price: number; landArea: number; buildingArea: number;
  bedrooms: number; bathrooms: number; carport: number; floors: number;
  electricityVa: number | null; waterSource: string | null;
  totalStock: number; availableStock: number;
}
export interface ApiProject {
  id: string; name: string; developerCompany: string; address: string; city: string;
  province: string | null; description: string | null; facilities: string[];
  developmentStatus: string; certificateType: string; imbPbg: string | null;
  coverImage: string | null; galleryImages: string[]; siteplanImage: string | null;
  bookingFee: number; paymentSchemes: string[]; promo: string | null;
  isVerified: boolean; createdAt: string; unitTypes: ApiUnitType[];
}

const inputCls = "w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]";
const labelCls = "block text-[11px] font-bold text-[#475569] mb-1";
const MAX_FILE = 2 * 1024 * 1024;
const emptyUnit = () => ({
  name: "", price: "", landArea: "", buildingArea: "", bedrooms: "2", bathrooms: "1",
  carport: "1", floors: "1", electricityVa: "1300", waterSource: "PDAM",
  totalStock: "", availableStock: "",
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className={labelCls}>{label}</label>{children}</div>;
}
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border border-[#E2E8F0] rounded-2xl p-4 space-y-3">
      <legend className="text-xs font-extrabold text-[#0F172A] px-1">{title}</legend>
      {children}
    </fieldset>
  );
}

async function fileToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error(`"${file.name}" bukan file gambar.`);
  if (file.size > MAX_FILE) throw new Error(`"${file.name}" lebih dari 2 MB. Kompres dulu ya.`);
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error(`Gagal membaca "${file.name}".`));
    r.readAsDataURL(file);
  });
}

function ImageField({ label, value, onChange, onError }: {
  label: string; value: string; onChange: (v: string) => void; onError: (m: string) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        {value && <img src={value} alt={label} className="w-16 h-11 rounded-lg object-cover border border-[#DCEBF7]" />}
        <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
          <ImagePlus className="w-3.5 h-3.5" /> Upload
          <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) try { onChange(await fileToDataUrl(f)); } catch (err) { onError((err as Error).message); }
              e.target.value = "";
            }} />
        </label>
        {value && (
          <button type="button" onClick={() => onChange("")} className="text-[#64748B] cursor-pointer" aria-label={`Hapus ${label}`}>
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <input className={`${inputCls} mt-2`} placeholder="atau tempel URL gambar https://…"
        value={value.startsWith("data:") ? "" : value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export default function ProjectForm({ onCreated, onCancel }: {
  onCreated: (p: ApiProject) => void; onCancel: () => void;
}) {
  const [f, setF] = useState({
    name: "", address: "", city: "", province: "", latitude: "", longitude: "",
    description: "", facilities: "", developmentStatus: "Dalam Pembangunan",
    certificateType: "SHM", imbPbg: "", bookingFee: "500000", promo: "",
  });
  const [schemes, setSchemes] = useState<string[]>(["KPR", "CASH"]);
  const [cover, setCover] = useState("");
  const [siteplan, setSiteplan] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [units, setUnits] = useState([emptyUnit()]);
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const setUnit = (i: number, k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setUnits((p) => p.map((u, j) => (j === i ? { ...u, [k]: e.target.value } : u)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setErrors([]);
    try {
      const res = await fetch("/api/developer/projects", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...f, facilities: f.facilities.split(",").map((s) => s.trim()).filter(Boolean),
          paymentSchemes: schemes, coverImage: cover || null, siteplanImage: siteplan || null,
          galleryImages: gallery, unitTypes: units,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const list = data.errors ? Object.values(data.errors as Record<string, string>) : [data.error || "Gagal menyimpan proyek."];
        setErrors([...new Set(list)]);
        return;
      }
      onCreated(data.project as ApiProject);
    } catch {
      setErrors(["Tidak bisa terhubung ke server. Coba lagi."]);
    } finally { setSaving(false); }
  }

  const unitFields: [string, string, string][] = [
    ["name", "Nama Tipe *", "Tipe 45/84"], ["price", "Harga (Rp) *", "480000000"],
    ["landArea", "LT (m²) *", "84"], ["buildingArea", "LB (m²) *", "45"],
    ["bedrooms", "Kamar Tidur", "2"], ["bathrooms", "Kamar Mandi", "1"],
    ["carport", "Carport", "1"], ["floors", "Lantai", "1"],
    ["electricityVa", "Listrik (VA)", "1300"], ["waterSource", "Sumber Air", "PDAM"],
    ["totalStock", "Stok Total *", "24"], ["availableStock", "Stok Tersedia *", "10"],
  ];

  return (
    <form onSubmit={submit} className="rk-card p-5 space-y-4">
      <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
        <Building2 className="w-4 h-4 text-[#0091DA]" /> Upload Perumahan Baru
      </h2>
      {errors.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 space-y-1">
          {errors.map((m) => <p key={m}>• {m}</p>)}
        </div>
      )}

      <Section title="1. Perumahan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Nama Perumahan / Cluster *"><input required className={inputCls} value={f.name} onChange={set("name")} placeholder="Griya Asri Residence" /></Field>
          <Field label="Status Pembangunan">
            <select className={inputCls} value={f.developmentStatus} onChange={set("developmentStatus")}>
              {["Pre-Launching", "Tahap Pengembangan", "Dalam Pembangunan", "Siap Huni"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Alamat Lengkap *"><input required className={inputCls} value={f.address} onChange={set("address")} placeholder="Jl. Raya Serpong No. 1" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Kota *"><input required className={inputCls} value={f.city} onChange={set("city")} placeholder="Tangerang" /></Field>
            <Field label="Provinsi"><input className={inputCls} value={f.province} onChange={set("province")} placeholder="Banten" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Latitude"><input type="number" step="any" className={inputCls} value={f.latitude} onChange={set("latitude")} placeholder="-6.200000" /></Field>
            <Field label="Longitude"><input type="number" step="any" className={inputCls} value={f.longitude} onChange={set("longitude")} placeholder="106.816666" /></Field>
          </div>
          <Field label="Fasilitas (pisah koma)"><input className={inputCls} value={f.facilities} onChange={set("facilities")} placeholder="Keamanan 24 Jam, Taman, Masjid" /></Field>
        </div>
        <Field label="Deskripsi"><textarea rows={3} className={inputCls} value={f.description} onChange={set("description")} placeholder="Ceritakan perumahan ini…" /></Field>
      </Section>

      <Section title="2. Legalitas">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Jenis Sertifikat *">
            <select className={inputCls} value={f.certificateType} onChange={set("certificateType")}>
              {["SHM", "HGB", "SHGB", "HPL", "AJB", "Girik", "Lainnya"].map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Nomor IMB / PBG"><input className={inputCls} value={f.imbPbg} onChange={set("imbPbg")} placeholder="Bila sudah terbit" /></Field>
        </div>
        <p className="text-[11px] text-[#64748B]">Proyek baru berstatus belum terverifikasi sampai dicek admin.</p>
      </Section>

      <Section title="3. Tipe Rumah">
        {units.map((u, i) => (
          <div key={i} className="border border-[#DCEBF7] rounded-xl p-3 space-y-3 bg-[#F8FAFC]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#0F172A]">Tipe {i + 1}</span>
              {units.length > 1 && (
                <button type="button" onClick={() => setUnits(units.filter((_, j) => j !== i))}
                  className="text-red-500 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5" /> Hapus tipe
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {unitFields.map(([key, label, ph]) => (
                <Field key={key} label={label}>
                  <input required={label.includes("*")} type={key === "name" || key === "waterSource" ? "text" : "number"}
                    min={key === "price" || key.endsWith("Area") ? 1 : 0} className={inputCls}
                    value={u[key as keyof typeof u]} onChange={setUnit(i, key)} placeholder={ph} />
                </Field>
              ))}
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setUnits([...units, emptyUnit()])}
          className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Tambah Tipe Rumah
        </button>
      </Section>

      <Section title="4. Media (maks. 2 MB/foto)">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <ImageField label="Foto Cover" value={cover} onChange={setCover} onError={(m) => setErrors([m])} />
          <ImageField label="Siteplan" value={siteplan} onChange={setSiteplan} onError={(m) => setErrors([m])} />
        </div>
        <Field label={`Galeri (${gallery.length}/10 foto)`}>
          <div className="flex flex-wrap items-center gap-2">
            {gallery.map((g, i) => (
              <span key={i} className="relative">
                <img src={g} alt={`Galeri ${i + 1}`} className="w-16 h-11 rounded-lg object-cover border border-[#DCEBF7]" />
                <button type="button" aria-label="Hapus foto galeri" onClick={() => setGallery(gallery.filter((_, j) => j !== i))}
                  className="absolute -top-1.5 -right-1.5 bg-white border border-[#E2E8F0] rounded-full p-0.5 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <label className="px-3 py-2 rounded-xl bg-[#E6F5FC] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5" /> Tambah Foto
              <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="hidden"
                onChange={async (e) => {
                  try {
                    const files = [...(e.target.files ?? [])].slice(0, 10 - gallery.length);
                    setGallery([...gallery, ...(await Promise.all(files.map(fileToDataUrl)))]);
                  } catch (err) { setErrors([(err as Error).message]); }
                  e.target.value = "";
                }} />
            </label>
          </div>
        </Field>
      </Section>

      <Section title="5. Penjualan">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Field label="Booking Fee (Rp)"><input type="number" min={0} className={inputCls} value={f.bookingFee} onChange={set("bookingFee")} /></Field>
          <Field label="Promo"><input className={inputCls} value={f.promo} onChange={set("promo")} placeholder="Gratis biaya KPR, dll" /></Field>
        </div>
        <Field label="Skema Pembayaran *">
          <div className="flex flex-wrap gap-3">
            {[["KPR", "KPR"], ["CASH", "Cash Keras"], ["CASH_BERTAHAP", "Cash Bertahap"]].map(([v, label]) => (
              <label key={v} className="text-xs font-bold text-[#475569] inline-flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={schemes.includes(v)}
                  onChange={(e) => setSchemes(e.target.checked ? [...schemes, v] : schemes.filter((s) => s !== v))} />
                {label}
              </label>
            ))}
          </div>
        </Field>
      </Section>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-4 py-2 rounded-xl border border-[#DCEBF7] text-xs font-bold text-[#64748B] cursor-pointer">Batal</button>
        <button type="submit" disabled={saving}
          className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60">
          {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          {saving ? "Menyimpan…" : "Simpan Proyek"}
        </button>
      </div>
    </form>
  );
}
