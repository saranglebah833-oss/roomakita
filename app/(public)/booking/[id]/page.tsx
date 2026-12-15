import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { BookingFormClient } from "./BookingFormClient";
import { INITIAL_PROPERTIES } from "@/lib/data";

export function generateStaticParams() {
  return INITIAL_PROPERTIES.map((p) => ({ id: p.id }));
}

// Listing contoh: form booking contoh. Unit asli (Parahyangan): alur KPR member.
export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dummy = INITIAL_PROPERTIES.find((p) => p.id === id);
  if (!dummy) redirect("/dashboard/kpr");
  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />
      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 py-6 flex-1">
        <Suspense fallback={<p className="rk-card p-6 text-xs text-[#64748B]">Memuat…</p>}><BookingFormClient property={dummy} /></Suspense>
      </main>
      <Footer />
    </div>
  );
}
