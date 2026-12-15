"use client";

import React from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import DeveloperVerificationAdmin from "@/components/admin/DeveloperVerificationAdmin";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";

export default function AdminManajemenDeveloperPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Manajemen Developer</h1>
            <p className="text-xs text-[#64748B] mt-0.5">Verifikasi legalitas pengembang dan kelola portofolio proyek aktif</p>
          </div>
          <Link href="/catalog" className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold self-start sm:self-auto">
            Lihat Katalog Publik
          </Link>
        </header>
        <DeveloperVerificationAdmin />
        <section className="rk-card p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[#0F172A]">Data Contoh Developer</h2>
          {INITIAL_PROPERTIES.map((d) => (
            <div key={d.id} className="p-3 rounded-2xl border border-[#DCEBF7] bg-white flex items-center gap-3">
              <img src={d.imageUrl} alt={d.title} className="w-20 h-14 rounded-xl object-cover border border-[#DCEBF7] shrink-0" />
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-[#0F172A] truncate">{d.title} <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">CONTOH</span></h3>
                <p className="text-xs text-[#64748B]">{d.developer} &bull; {d.location}, {d.city} &bull; {formatRupiah(d.price)}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </AuthGuard>
  );
}
