"use client";

import React from "react";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { DemoProperty } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";

export function FeaturedPropertiesGrid({ properties }: { properties: DemoProperty[] }) {
  const { savedIds, openFavoriteModal } = useFavoriteModal();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {properties.map((prop) => {
        const isFav = savedIds.includes(prop.id);
        return (
          <div
            key={prop.id}
            className="rk-card overflow-hidden hover:border-[#0091DA] transition-colors flex flex-col justify-between group"
          >
            <div>
              <div className="relative h-48 w-full bg-[#E6F5FC] overflow-hidden">
                <Link href={`/listing/${prop.id}`}>
                  <img
                    src={prop.imageUrl}
                    alt={prop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    openFavoriteModal({
                      id: prop.id,
                      title: prop.title,
                      price: prop.price,
                      imageUrl: prop.imageUrl,
                    })
                  }
                  aria-label={`Simpan ${prop.title} ke Favorit`}
                  className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                    isFav
                      ? "bg-[#0091DA] text-white"
                      : "bg-white/95 text-[#0091DA] hover:bg-[#0091DA] hover:text-white"
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                </button>
              </div>

              <div className="p-4 flex flex-col gap-1">
                <Link href={`/listing/${prop.id}`} className="hover:text-[#0091DA] transition-colors">
                  <h3 className="text-sm font-extrabold text-[#0F172A] line-clamp-1">
                    {prop.title}
                  </h3>
                </Link>
                <span className="text-base font-extrabold text-[#0091DA] num-tabular">
                  {formatRupiah(prop.price)}
                </span>
                <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0091DA] shrink-0" />
                  <span className="truncate">{prop.city || prop.location}</span>
                </p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2 border-t border-[#E6F5FC] flex items-center justify-between gap-2">
              <Link
                href={`/listing/${prop.id}/siteplan`}
                className="text-xs font-bold text-[#0091DA] hover:underline"
              >
                Siteplan
              </Link>
              <Link
                href={`/listing/${prop.id}`}
                className="px-3 py-1.5 rounded-xl bg-[#E6F5FC] hover:bg-[#0091DA] text-[#0091DA] hover:text-white text-xs font-bold transition-colors"
              >
                Lihat Detail
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
