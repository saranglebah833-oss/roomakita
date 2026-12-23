"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ImageOff, MapPin } from "lucide-react";
import { UnitDetailModal, type ModalInspection } from "@/components/public/UnitDetailModal";

interface Unit {
  id: string; unitTypeId: string; unitTypeName: string; code: string; status: string;
  priceOverride: number | null; description: string | null;
  denahImages: string[]; photoImages: string[];
}
interface Project {
  id: string; name: string; developerCompany: string; city: string; province: string;
  siteplanImage: string | null; units: Unit[];
  unitTypes: { id: string; price: number; landArea: number; buildingArea: number; bedrooms: number; bathrooms: number; carport: number; floors: number }[];
  inspection: ModalInspection | null;
}

const STATUS: Record<string, { label: string; cls: string; dot: string }> = {
  TERSEDIA: { label: "Tersedia", cls: "bg-emerald-50 text-[#16A34A] border-emerald-200", dot: "bg-[#16A34A]" },
  TERBOOKING: { label: "Booking", cls: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  SP3K: { label: "SP3K", cls: "bg-sky-50 text-[#0091DA] border-sky-200", dot: "bg-[#0091DA]" },
  AKAD: { label: "Akad", cls: "bg-violet-50 text-violet-700 border-violet-200", dot: "bg-violet-500" },
  TERJUAL: { label: "Terjual", cls: "bg-slate-100 text-[#64748B] border-slate-200", dot: "bg-slate-400" },
  RUMAH_CONTOH: { label: "Rumah Contoh", cls: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  PROSES_BANK: { label: "Proses Bank", cls: "bg-sky-50 text-[#0091DA] border-sky-200", dot: "bg-[#0091DA]" },
};
const statusOf = (s: string) => STATUS[s] ?? { label: s, cls: "bg-slate-100 text-[#64748B] border-slate-200", dot: "bg-slate-400" };

export function ApiProjectSiteplan({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Unit | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/public/projects/${encodeURIComponent(projectId)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (r.status === 404) return setState("notfound");
        if (!r.ok) throw new Error(d.error || "Gagal memuat siteplan proyek.");
        setProject(d.project);
        setState("ok");
      })
      .catch((e) => { setError(e.message); setState("error"); });
  }, [projectId]);

  if (state === "loading") return <p className="rk-card p-6 text-xs text-[#64748B]">Memuat siteplan…</p>;
  if (state === "notfound")
    return (
      <div className="rk-card p-6 text-center space-y-2">
        <p className="text-sm font-extrabold text-[#0F172A]">Proyek tidak ditemukan</p>
        <p className="text-xs text-[#64748B]">Proyek ini belum terverifikasi atau sudah tidak tersedia.</p>
        <Link href="/listing" className="inline-block text-xs font-bold text-[#0091DA]">Kembali ke daftar proyek</Link>
      </div>
    );
  if (state === "error" || !project)
    return <p className="rk-card p-6 text-xs text-red-600">{error || "Gagal memuat siteplan proyek."}</p>;


  return (
    <div className="space-y-4">
      <header className="rk-card px-5 py-4">
        <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">Siteplan {project.name}</h1>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#64748B]">
          <MapPin className="h-3.5 w-3.5 text-[#0091DA]" /> {project.city}, {project.province} • {project.developerCompany}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {Object.entries(STATUS)
            .map(([key, s]) => ({ ...s, count: project.units.filter((u) => u.status === key).length }))
            .filter((s) => s.count > 0)
            .map((s) => (
              <span key={s.label} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${s.cls}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label} ({s.count})
              </span>
            ))}
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rk-card overflow-hidden">
          {project.siteplanImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.siteplanImage} alt={`Siteplan ${project.name}`} className="max-h-[560px] w-full object-contain bg-[#F4F9FE]" />
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center gap-2 p-8 text-center">
              <ImageOff className="h-8 w-8 text-[#94A3B8]" />
              <p className="text-xs font-bold text-[#0F172A]">Foto siteplan belum diupload developer</p>
              <p className="max-w-sm text-xs text-[#64748B]">Daftar unit di samping tetap bisa dilihat; gambar denah kawasan akan tampil di sini setelah developer mengunggahnya.</p>
            </div>
          )}
        </section>

        <aside className="rk-card p-4">
          <h2 className="text-sm font-extrabold text-[#0F172A]">Daftar Unit ({project.units.length})</h2>
          {project.units.length === 0 ? (
            <p className="mt-2 text-xs text-[#64748B]">Belum ada unit terdaftar untuk proyek ini.</p>
          ) : (
            <div className="mt-3 grid max-h-[520px] grid-cols-2 gap-2 overflow-y-auto pr-1 lg:grid-cols-1">
              {project.units.map((u) => {
                const s = statusOf(u.status);
                return (
                  <button key={u.id} type="button" onClick={() => setSelected(u)}
                    className={`rounded-xl border p-3 text-left cursor-pointer ${selected?.id === u.id ? "border-[#0091DA] bg-[#E6F5FC]" : "border-[#DCEBF7] bg-[#F4F9FE]/60 hover:border-[#0091DA]"}`}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0F172A]">{u.code}</span>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${s.cls}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#64748B]">{u.unitTypeName}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {selected && (
        <UnitDetailModal unit={selected}
          unitType={project.unitTypes.find((t) => t.id === selected.unitTypeId)}
          inspection={project.inspection} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

export default ApiProjectSiteplan;
