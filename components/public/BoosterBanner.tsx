"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Banner {
  id: string;
  projectId: string;
  projectName: string;
  headline: string;
  imageUrl: string;
  ctaLabel: string | null;
}

/** Banner booster beranda: hanya banner disetujui & periode aktif dari API. Kosong = tidak tampil. */
export function BoosterBanner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    fetch("/api/public/banners")
      .then((r) => (r.ok ? r.json() : { banners: [] }))
      .then((d) => setBanners(Array.isArray(d.banners) ? d.banners : []))
      .catch(() => setBanners([]));
  }, []);

  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (banners.length === 0) return null;
  const b = banners[Math.min(idx, banners.length - 1)];
  const go = (d: number) => setIdx((i) => (i + d + banners.length) % banners.length);

  return (
    <section aria-label="Banner iklan" className="relative overflow-hidden rounded-3xl border border-[#B3E2FA] shadow-[0_20px_45px_-22px_rgba(6,41,102,0.5)] bg-[#062966]">
      <span className="absolute right-3 top-3 z-10 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
        Iklan
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={b.imageUrl} alt={b.headline} className="h-44 w-full object-cover sm:h-56" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#062966]/85 via-[#062966]/40 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-center gap-1.5 p-5 sm:p-7">
        <p className="text-[11px] font-bold uppercase tracking-wide text-[#7DD3FC]">{b.projectName}</p>
        <h2 className="max-w-md text-lg font-extrabold leading-snug text-white sm:text-2xl">{b.headline}</h2>
        <Link
          href={`/listing/${b.projectId}`}
          className="rk-btn-primary mt-1.5 self-start rounded-xl px-4 py-2 text-xs font-bold text-white"
        >
          {b.ctaLabel || "Lihat Proyek"}
        </Link>
      </div>
      {banners.length > 1 && (
        <>
          <button type="button" aria-label="Banner sebelumnya" onClick={() => go(-1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#0F172A] cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Banner berikutnya" onClick={() => go(1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/85 p-1.5 text-[#0F172A] cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </button>
          <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5">
            {banners.map((x, i) => (
              <button key={x.id} type="button" aria-label={`Banner ${i + 1}`} onClick={() => setIdx(i)}
                className={`h-1.5 rounded-full cursor-pointer ${i === idx ? "w-5 bg-white" : "w-1.5 bg-white/50"}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default BoosterBanner;
