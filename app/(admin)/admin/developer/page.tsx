"use client";

import React from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import DeveloperVerificationAdmin from "@/components/admin/DeveloperVerificationAdmin";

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
      </div>
    </AuthGuard>
  );
}
