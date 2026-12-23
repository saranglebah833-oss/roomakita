"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bath, BedDouble, ChevronLeft, ChevronRight, ClipboardCheck, ImageOff, Ruler, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";

export interface ModalUnit {
  id: string; unitTypeId: string; unitTypeName: string; code: string; status: string;
  priceOverride: number | null; description: string | null;
  denahImages: string[]; photoImages: string[];
}
export interface ModalUnitType {
  id: string; price: number; landArea?: number; buildingArea?: number;
  bedrooms?: number; bathrooms?: number; carport?: number; floors?: number;
}
export interface ModalInspection {
  totalScore: number; band: string; notes?: string | null;
  components?: { label: string; score: number }[];
}

const STATUS: Record<string, { label: string; cls: string }> = {
  TERSEDIA: { label: "Tersedia", cls: "bg-emerald-50 text-[#16A34A] border-emerald-200" },
  TERBOOKING: { label: "Booking", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  SP3K: { label: "SP3K", cls: "bg-sky-50 text-[#0091DA] border-sky-200" },
  AKAD: { label: "Akad", cls: "bg-violet-50 text-violet-700 border-violet-200" },
  TERJUAL: { label: "Terjual", cls: "bg-slate-100 text-[#64748B] border-slate-200" },
  RUMAH_CONTOH: { label: "Rumah Contoh", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  PROSES_BANK: { label: "Proses Bank", cls: "bg-sky-50 text-[#0091DA] border-sky-200" },
};
const bandCls = (b: string) =>
  b === "HIJAU" ? "border-emerald-200 bg-emerald-50 text-[#16A34A]"
  : b === "KUNING" ? "border-amber-200 bg-amber-50 text-amber-700"
  : "border-red-200 bg-red-50 text-red-700";

export function UnitDetailModal({ unit, unitType, inspection, onClose }: {
  unit: ModalUnit; unitType?: ModalUnitType; inspection: ModalInspection | null; onClose: () => void;
}) {
  const slides = [
    ...unit.photoImages.map((src) => ({ src, label: "Foto Rumah" })),
    ...unit.denahImages.map((src) => ({ src, label: "Denah" })),
  ];
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);
  const go = (d: number) => setIdx((i) => (i + d + slides.length) % slides.length);
  const price = unit.priceOverride ?? unitType?.price ?? null;
  const st = STATUS[unit.status] ?? { label: unit.status, cls: "bg-slate-100 text-[#64748B] border-slate-200" };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length]);

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label={`Detail unit ${unit.code}`}>
      <button type="button" aria-label="Tutup" onClick={onClose} className="absolute inset-0 cursor-pointer bg-black/60" />
      <div className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <button type="button" onClick={onClose} aria-label="Tutup detail unit"
          className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75">
          <X className="h-5 w-5" />
        </button>

        <div className="relative shrink-0 bg-[#F4F9FE]"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current == null || slides.length < 2) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}>
          {slides.length ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slides[idx].src} alt={`${slides[idx].label} unit ${unit.code}`} className="h-64 w-full object-cover sm:h-80" />
              <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white">{slides[idx].label}</span>
              {slides.length > 1 && (
                <>
                  <button type="button" aria-label="Foto sebelumnya" onClick={() => go(-1)}
                    className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" aria-label="Foto berikutnya" onClick={() => go(1)}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                    {slides.map((s, i) => (
                      <button key={s.src + i} type="button" aria-label={`Foto ${i + 1}`} onClick={() => setIdx(i)}
                        className={`h-2 cursor-pointer rounded-full ${i === idx ? "w-5 bg-white" : "w-2 bg-white/50"}`} />
                    ))}
                  </span>
                </>
              )}
            </>
          ) : (
            <div className="flex h-48 flex-col items-center justify-center gap-2 text-center">
              <ImageOff className="h-8 w-8 text-[#94A3B8]" />
              <p className="text-xs font-bold text-[#0F172A]">Foto dan denah unit belum diupload developer</p>
            </div>
          )}
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-[#0F172A]">Unit {unit.code}</h2>
              <p className="text-xs text-[#64748B]">{unit.unitTypeName}</p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${st.cls}`}>{st.label}</span>
          </div>

          <p className="text-xl font-extrabold text-[#0091DA]">{price != null ? formatRupiah(price) : "Hubungi developer"}</p>

          {unitType && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-[#334155]">
              {unitType.landArea != null && <span className="inline-flex items-center gap-1"><Ruler className="h-3.5 w-3.5 text-[#0091DA]" /> LT {unitType.landArea} m² / LB {unitType.buildingArea} m²</span>}
              {unitType.bedrooms != null && <span className="inline-flex items-center gap-1"><BedDouble className="h-3.5 w-3.5 text-[#0091DA]" /> {unitType.bedrooms} KT</span>}
              {unitType.bathrooms != null && <span className="inline-flex items-center gap-1"><Bath className="h-3.5 w-3.5 text-[#0091DA]" /> {unitType.bathrooms} KM</span>}
              {unitType.carport != null && <span>Carport {unitType.carport}</span>}
              {unitType.floors != null && <span>{unitType.floors} lantai</span>}
            </div>
          )}

          {unit.description && <p className="text-sm leading-relaxed text-[#334155]">{unit.description}</p>}

          {inspection && (
            <section className="rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0F172A]">
                  <ClipboardCheck className="h-4 w-4 text-[#0091DA]" /> Hasil Inspeksi Rumah
                </h3>
                <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${bandCls(inspection.band)}`}>
                  Skor {inspection.totalScore} • {inspection.band}
                </span>
              </div>
              {inspection.components && inspection.components.length > 0 && (
                <div className="mt-3 space-y-2">
                  {inspection.components.map((c) => (
                    <div key={c.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#334155]">{c.label}</span>
                        <span className="font-extrabold text-[#0F172A]">{c.score}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#DCEBF7]">
                        <div className={`h-full rounded-full ${c.score > 70 ? "bg-[#16A34A]" : c.score >= 50 ? "bg-amber-500" : "bg-red-500"}`}
                          style={{ width: `${Math.min(100, Math.max(0, c.score))}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {inspection.notes && <p className="mt-3 text-xs leading-relaxed text-[#64748B]">{inspection.notes}</p>}
            </section>
          )}

          {unit.status === "TERSEDIA" ? (
            <Link href="/dashboard/kpr" className="rk-btn-primary block rounded-xl px-4 py-3 text-center text-sm font-bold text-white">
              Booking / Pengajuan KPR Unit {unit.code}
            </Link>
          ) : (
            <p className={`rounded-xl border px-4 py-3 text-center text-sm font-bold ${st.cls}`}>
              Unit ini berstatus {st.label}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
