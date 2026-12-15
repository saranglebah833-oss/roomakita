import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ApiProjectDetail } from "@/components/public/ApiProjectDetail";
import { PropertyDetailView } from "@/components/modules/PropertyDetailView";
import { INITIAL_PROPERTIES, SITEPLAN_DATA } from "@/lib/data";

export function generateStaticParams() {
  return [{ id: "parahyangan-estate-sindanggalih" },
    ...INITIAL_PROPERTIES.map((p) => ({ id: p.id }))];
}

// Proyek API terverifikasi (Parahyangan) + listing contoh, tampil bersama.
export default async function PropertyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dummy = INITIAL_PROPERTIES.find((p) => p.id === id);
  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />
      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
        {dummy ? (
          <PropertyDetailView property={dummy} kavlings={SITEPLAN_DATA[id] ?? []} />
        ) : (
          <Suspense fallback={<p className="rk-card p-6 text-xs text-[#64748B]">Memuat…</p>}><ApiProjectDetail projectId={id} /></Suspense>
        )}
      </main>
      <Footer />
    </div>
  );
}
