import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Building, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { SitePlan } from "@/components/modules/SitePlan";
import { ApiProjectSiteplan } from "@/components/public/ApiProjectSiteplan";
import { INITIAL_PROPERTIES, SITEPLAN_DATA } from "@/lib/data";

export function generateStaticParams() {
  return INITIAL_PROPERTIES.map((p) => ({ id: p.id }));
}

export default async function SitePlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await params;
  const id = resolved?.id || "prop-slk-b3-12";
  const staticProperty = INITIAL_PROPERTIES.find((p) => p.id === id);
  if (!staticProperty) {
    // Siteplan proyek API: foto siteplan + daftar kode unit & status,
    // klik unit untuk denah/foto/deskripsi/inspeksi. Tanpa drawing.
    return (
      <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
        <Navbar />
        <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
          <ApiProjectSiteplan projectId={id} />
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

      {/* Bright Livin Siteplan Banner */}
      <section className="w-full rk-banner-primary text-white">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-2.5">
          <Link
            href={`/listing/${property.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-50 hover:text-white transition-colors self-start"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Detail Properti
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-white text-[#0091DA]">
                  Siteplan Perumahan
                </span>
                <span className="text-[11px] text-sky-50 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  Visualisasi Lokasi &amp; Ketersediaan Unit
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">
                {property.title}
              </h1>
              <p className="text-xs text-sky-50 flex items-center gap-1.5 mt-1">
                <Building className="w-3.5 h-3.5 text-white" />
                {property.developer} &bull; <MapPin className="w-3.5 h-3.5 text-white" />
                {property.location}
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex flex-col gap-6 flex-1">
        {/* SitePlan Full Module */}
        <SitePlan kavlings={kavlings} propertyId={property.id} />
      </main>

      <Footer />
    </div>
  );
}

