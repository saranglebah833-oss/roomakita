import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { PropertyDetailView } from "@/components/modules/PropertyDetailView";
import { ApiProjectDetail } from "@/components/public/ApiProjectDetail";
import { INITIAL_PROPERTIES, SITEPLAN_DATA } from "@/lib/data";

export function generateStaticParams() {
  return INITIAL_PROPERTIES.map((p) => ({ id: p.id }));
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await params;
  const id = resolved?.id || "prop-slk-b3-12";
  const staticProperty = INITIAL_PROPERTIES.find((p) => p.id === id);
  if (!staticProperty) {
    // Proyek developer dari API (terverifikasi) — detail + video preview.
    return (
      <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
        <Navbar />
        <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
          <ApiProjectDetail projectId={id} />
        </main>
        <Footer />
      </div>
    );
  }
  const property = staticProperty;

  const kavlings = SITEPLAN_DATA[property.id] ?? [];

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />

      <div className="w-full rk-banner-primary text-white">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-sky-50">
              <Link href="/" className="hover:text-white transition-colors">Beranda</Link>
              <span>/</span>
              <Link href="/catalog" className="hover:text-white transition-colors">Katalog Properti</Link>
              <span>/</span>
              <span className="text-white font-semibold">{property.title}</span>
            </div>
            <h2 className="text-lg md:text-xl font-extrabold tracking-tight mt-1">
              Detail Properti Terverifikasi
            </h2>
          </div>
          <Link
            href={`/listing/${property.id}/siteplan`}
            className="px-4 py-2 rounded-lg bg-[#F5B731] hover:bg-[#E5A721] text-[#0F172A] text-xs font-extrabold transition-colors shrink-0 self-start sm:self-auto"
          >
            Buka Siteplan Digital →
          </Link>
        </div>
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-6 flex-1">
        <PropertyDetailView property={property} kavlings={kavlings} />
      </main>

      <Footer />
    </div>
  );
}
