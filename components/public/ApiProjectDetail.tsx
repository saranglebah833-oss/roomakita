"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Bath, BedDouble, Car, ClipboardCheck, LayoutGrid, MapPin, PlayCircle, Ruler } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { UnitDetailModal, type ModalInspection, type ModalUnit } from "@/components/public/UnitDetailModal";

interface UnitType {
  id: string; name: string; price: number; landArea: number; buildingArea: number;
  bedrooms: number; bathrooms: number; carport: number; floors: number;
  electricityVa: number | null; waterSource: string | null;
  totalStock: number; availableStock: number;
}
interface Project {
  id: string; name: string; developerCompany: string; address: string; city: string; province: string;
  description: string | null; facilities: string[]; coverImage: string | null; galleryImages: string[];
  bookingFee: number | null; paymentSchemes: string[]; promo: string | null;
  certificateType: string | null; developmentStatus: string | null; isVerified: boolean;
  unitTypes: UnitType[];
  units: ModalUnit[];
  videos: { id: string; title: string; videoUrl: string; thumbnailUrl: string | null }[];
  inspection: ModalInspection | null;
}

const UNIT_STATUS: Record<string, string> = {
  TERSEDIA: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  TERBOOKING: "bg-amber-50 text-amber-700 border-amber-200",
  SP3K: "bg-sky-50 text-[#0091DA] border-sky-200",
  AKAD: "bg-violet-50 text-violet-700 border-violet-200",
  TERJUAL: "bg-slate-100 text-[#64748B] border-slate-200",
  RUMAH_CONTOH: "bg-rose-50 text-rose-700 border-rose-200",
  PROSES_BANK: "bg-sky-50 text-[#0091DA] border-sky-200",
};
const UNIT_LABEL: Record<string, string> = {
  TERSEDIA: "Tersedia", TERBOOKING: "Booking", SP3K: "SP3K", AKAD: "Akad", TERJUAL: "Terjual", RUMAH_CONTOH: "Rumah Contoh", PROSES_BANK: "Proses Bank",
};

function youtubeEmbed(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

export function ApiProjectDetail({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<ModalUnit | null>(null);
  const [hero, setHero] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/public/projects/${encodeURIComponent(projectId)}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}));
        if (r.status === 404) return setState("notfound");
        if (!r.ok) throw new Error(d.error || "Gagal memuat detail proyek.");
        setProject(d.project);
        setHero(d.project.coverImage ?? d.project.galleryImages?.[0] ?? null);
        setState("ok");
      })
      .catch((e) => { setError(e.message); setState("error"); });
  }, [projectId]);

  if (state === "loading") return <p className="rk-card p-6 text-xs text-[#64748B]">Memuat detail proyek…</p>;
  if (state === "notfound")
    return (
      <div className="rk-card p-6 text-center space-y-2">
        <p className="text-sm font-extrabold text-[#0F172A]">Proyek tidak ditemukan</p>
        <p className="text-xs text-[#64748B]">Proyek ini belum terverifikasi atau sudah tidak tersedia.</p>
        <Link href="/listing" className="inline-block text-xs font-bold text-[#0091DA]">Kembali ke daftar proyek</Link>
      </div>
    );
  if (state === "error" || !project)
    return <p className="rk-card p-6 text-xs text-red-600">{error || "Gagal memuat detail proyek."}</p>;

  const gallery = [...new Set([project.coverImage, ...project.galleryImages].filter(Boolean))] as string[];
  const minPrice = project.unitTypes.length ? Math.min(...project.unitTypes.map((t) => t.price)) : null;

  return (
    <div className="space-y-4">
      <section className="rk-card overflow-hidden">
        {hero ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={hero} alt={project.name} className="h-64 w-full object-cover sm:h-80" />
        ) : (
          <div className="flex h-48 items-center justify-center bg-[#E6F5FC] text-xs font-bold text-[#64748B]">
            Foto proyek belum diupload developer
          </div>
        )}
        {gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3">
            {gallery.map((src) => (
              <button key={src} type="button" onClick={() => setHero(src)} className="shrink-0 cursor-pointer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className={`h-16 w-24 rounded-xl border-2 object-cover ${hero === src ? "border-[#0091DA]" : "border-transparent"}`} />
              </button>
            ))}
          </div>
        )}
        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-extrabold tracking-tight text-[#0F172A]">{project.name}</h1>
            {project.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-[#16A34A]">
                <BadgeCheck className="h-3 w-3" /> Terverifikasi
              </span>
            )}
            {project.inspection && (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-[#0091DA]">
                <ClipboardCheck className="h-3 w-3" /> Skor inspeksi {project.inspection.totalScore} ({project.inspection.band})
              </span>
            )}
          </div>
          <p className="text-xs font-bold text-[#334155]">{project.developerCompany}</p>
          <p className="flex items-start gap-1 text-xs text-[#64748B]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0091DA]" />
            {[project.address, project.city, project.province].filter(Boolean).join(", ")}
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#64748B]">
            {minPrice != null && <span>Mulai <b className="text-[#0F172A]">{formatRupiah(minPrice)}</b></span>}
            {project.bookingFee != null && <span>Booking fee <b className="text-[#0F172A]">{formatRupiah(project.bookingFee)}</b></span>}
            {project.certificateType && <span>Sertifikat <b className="text-[#0F172A]">{project.certificateType}</b></span>}
            {project.developmentStatus && <span>Status <b className="text-[#0F172A]">{project.developmentStatus}</b></span>}
          </div>
          {project.promo && <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700">{project.promo}</p>}
          <div className="flex flex-wrap gap-2 pt-1">
            <Link href={`/listing/${project.id}/siteplan`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0091DA] px-4 py-2 text-xs font-bold text-[#0091DA]">
              <LayoutGrid className="h-3.5 w-3.5" /> Lihat Siteplan & Unit
            </Link>
            <Link href="/dashboard/kpr" className="rk-btn-primary rounded-xl px-4 py-2 text-xs font-bold text-white">
              Booking / Simulasi KPR
            </Link>
          </div>
        </div>
      </section>

      {(project.description || project.facilities.length > 0 || project.paymentSchemes.length > 0) && (
        <section className="rk-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-[#0F172A]">Tentang Proyek</h2>
          {project.description && <p className="whitespace-pre-line text-xs leading-relaxed text-[#334155]">{project.description}</p>}
          {project.facilities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {project.facilities.map((f) => (
                <span key={f} className="rounded-full border border-[#DCEBF7] bg-[#F4F9FE] px-2.5 py-0.5 text-[11px] font-bold text-[#334155]">{f}</span>
              ))}
            </div>
          )}
          {project.paymentSchemes.length > 0 && (
            <p className="text-xs text-[#64748B]">Skema pembayaran: <b className="text-[#0F172A]">{project.paymentSchemes.join(" • ")}</b></p>
          )}
        </section>
      )}

      <section className="rk-card p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-[#0F172A]">Tipe Rumah</h2>
        {project.unitTypes.length === 0 ? (
          <p className="text-xs text-[#64748B]">Tipe rumah belum didaftarkan developer.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {project.unitTypes.map((t) => (
              <article key={t.id} className="rounded-xl border border-[#DCEBF7] bg-[#F4F9FE]/60 p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold text-[#0F172A]">{t.name}</h3>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${t.availableStock > 0 ? "border-emerald-200 bg-emerald-50 text-[#16A34A]" : "border-slate-200 bg-slate-100 text-[#64748B]"}`}>
                    {t.availableStock > 0 ? `Sisa ${t.availableStock} dari ${t.totalStock} unit` : "Stok habis"}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#0091DA]">{formatRupiah(t.price)}</p>
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1"><Ruler className="h-3 w-3" /> LT {t.landArea} m² / LB {t.buildingArea} m²</span>
                  <span className="inline-flex items-center gap-1"><BedDouble className="h-3 w-3" /> {t.bedrooms} KT</span>
                  <span className="inline-flex items-center gap-1"><Bath className="h-3 w-3" /> {t.bathrooms} KM</span>
                  <span className="inline-flex items-center gap-1"><Car className="h-3 w-3" /> Carport {t.carport}</span>
                  <span>{t.floors} lantai</span>
                  {t.electricityVa != null && <span>{t.electricityVa} VA</span>}
                  {t.waterSource && <span>Air: {t.waterSource}</span>}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {project.videos.length > 0 && (
        <section className="rk-card p-5 space-y-3">
          <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
            <PlayCircle className="h-4 w-4 text-[#0091DA]" /> Video Proyek
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {project.videos.map((v) => {
              const embed = youtubeEmbed(v.videoUrl);
              return (
                <figure key={v.id} className="space-y-1.5">
                  {embed ? (
                    <iframe src={embed} title={v.title} allowFullScreen
                      className="aspect-video w-full rounded-xl border border-[#DCEBF7]" />
                  ) : (
                    <video src={v.videoUrl} poster={v.thumbnailUrl ?? undefined} controls
                      className="aspect-video w-full rounded-xl border border-[#DCEBF7] bg-black" />
                  )}
                  <figcaption className="text-xs font-bold text-[#334155]">{v.title}</figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      )}

      <section className="rk-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[#0F172A]">Unit ({project.units.length})</h2>
          <Link href={`/listing/${project.id}/siteplan`} className="text-xs font-bold text-[#0091DA]">Detail di siteplan →</Link>
        </div>
        {project.units.length === 0 ? (
          <p className="text-xs text-[#64748B]">Belum ada unit terdaftar untuk proyek ini.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {project.units.map((u) => (
              <button key={u.id} type="button" onClick={() => setSelectedUnit(u)}
                title={`${u.unitTypeName} — ${UNIT_LABEL[u.status] ?? u.status}`}
                className={`cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-bold hover:border-[#0091DA] ${UNIT_STATUS[u.status] ?? "border-slate-200 bg-slate-100 text-[#64748B]"}`}>
                {u.code}
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedUnit && (
        <UnitDetailModal unit={selectedUnit}
          unitType={project.unitTypes.find((t) => t.id === selectedUnit.unitTypeId)}
          inspection={project.inspection} onClose={() => setSelectedUnit(null)} />
      )}
    </div>
  );
}

export default ApiProjectDetail;
