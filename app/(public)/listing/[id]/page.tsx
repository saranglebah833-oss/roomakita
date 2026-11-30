import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { PropertyDetailView } from "@/components/modules/PropertyDetailView";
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
  const property = INITIAL_PROPERTIES.find((p) => p.id === id) || INITIAL_PROPERTIES[0];

  const kavlings = SITEPLAN_DATA[property.id] ?? [];

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F8FAFC] overflow-x-hidden">
      <Navbar />

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-6 py-6 flex flex-col gap-6 flex-1">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
          <Link href="/" className="hover:text-[#0F172A] transition-colors">Beranda</Link>
          <span>/</span>
          <Link href="/catalog" className="hover:text-[#0F172A] transition-colors">Katalog Properti</Link>
          <span>/</span>
          <span className="text-[#0F172A] font-semibold">{property.title}</span>
        </div>

        {/* Sikumbang-standard Detail View with full CRUD & upload */}
        <PropertyDetailView property={property} kavlings={kavlings} />
      </main>

      <Footer />
    </div>
  );
}
