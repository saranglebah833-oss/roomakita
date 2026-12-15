import React, { Suspense } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { ApiProjectSiteplan } from "@/components/public/ApiProjectSiteplan";

export function generateStaticParams() {
  return [{ id: "parahyangan-estate-sindanggalih" }];
}

// Hanya siteplan proyek API terverifikasi (foto + kode unit). Id dummy -> kosong/404.
export default async function SitePlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />
      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
        <Suspense fallback={<p className="rk-card p-6 text-xs text-[#64748B]">Memuat…</p>}><ApiProjectSiteplan projectId={id} /></Suspense>
      </main>
      <Footer />
    </div>
  );
}
