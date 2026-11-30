import React from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { SitePlanBuilderStudio } from "@/components/modules/SitePlanBuilderStudio";
import { INITIAL_PROPERTIES } from "@/lib/data";

export function generateStaticParams() {
  return INITIAL_PROPERTIES.map((p) => ({ id: p.id }));
}

export default async function SitePlanBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await params;
  const id = resolved?.id || "prop-slk-b3-12";
  const property = INITIAL_PROPERTIES.find((p) => p.id === id) || INITIAL_PROPERTIES[0];

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F8FAFC] overflow-x-hidden">
      <Navbar />

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-6 py-6 flex flex-col gap-6 flex-1">
        <SitePlanBuilderStudio
          propertyId={property.id}
          propertyTitle={property.title}
        />
      </main>

      <Footer />
    </div>
  );
}

