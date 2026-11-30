import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Building, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { SitePlan } from "@/components/modules/SitePlan";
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
  const property = INITIAL_PROPERTIES.find((p) => p.id === id) || INITIAL_PROPERTIES[0];

  const kavlings = SITEPLAN_DATA[property.id] ?? [];

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F8FAFC] overflow-x-hidden">
      <Navbar />

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-6 py-6 flex flex-col gap-6 flex-1">
        {/* Navigation & Header */}
        <div className="flex flex-col gap-3 pb-4 border-b border-[#E2E8F0]">
          <Link
            href={`/listing/${property.id}`}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#0099E5] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Detail Lokasi Perumahan
          </Link>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0099E5] border border-[#E2E8F0]">
                  Siteplan Digital Resmi
                </span>
                <span className="text-[11px] text-[#64748B] flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                  Terintegrasi Database Sikumbang Tapera
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                SITEPLAN DIGITAL: {property.title.toUpperCase()}
              </h1>
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-1">
                <Building className="w-3.5 h-3.5 text-[#64748B]" />
                Pengembang: {property.developer} &bull; <MapPin className="w-3.5 h-3.5 text-[#64748B]" />
                {property.location}
              </p>
            </div>
          </div>
        </div>

        {/* SitePlan Full Module */}
        <SitePlan kavlings={kavlings} propertyId={property.id} />
      </main>

      <Footer />
    </div>
  );
}

