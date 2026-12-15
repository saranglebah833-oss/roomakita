import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ApiProjectSiteplan } from "@/components/public/ApiProjectSiteplan";
import { SitePlan } from "@/components/modules/SitePlan";
import { INITIAL_PROPERTIES, SITEPLAN_DATA } from "@/lib/data";

export function generateStaticParams() {
  return [{ id: "parahyangan-estate-sindanggalih" },
    ...INITIAL_PROPERTIES.map((p) => ({ id: p.id }))];
}

// Parahyangan: foto siteplan keseluruhan + daftar unit. Contoh: siteplan dummy.
export default async function SitePlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dummy = INITIAL_PROPERTIES.find((p) => p.id === id);
  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />
      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
        {dummy ? (
          <SitePlan kavlings={SITEPLAN_DATA[id] ?? []} propertyId={id} />
        ) : (
          <Suspense fallback={<p className="rk-card p-6 text-xs text-[#64748B]">Memuat…</p>}><ApiProjectSiteplan projectId={id} /></Suspense>
        )}
      </main>
      <Footer />
    </div>
  );
}
