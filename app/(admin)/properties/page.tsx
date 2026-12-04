"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { INITIAL_PROPERTIES, DemoProperty, getSiteplanStats } from "@/lib/data";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession, type AuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import {
  CheckCircle2,
  AlertTriangle,
  MapPin,
} from "lucide-react";

export default function AdminPropertiesPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [properties, setProperties] = useState<DemoProperty[]>(INITIAL_PROPERTIES);

  useEffect(() => {
    const s = getAuthSession();
    setSession(s);
    if (s?.role === "DEVELOPER" && s.developerCompany) {
      setProperties(
        INITIAL_PROPERTIES.filter(
          (p) => p.developer.toLowerCase() === s.developerCompany!.toLowerCase()
        )
      );
    }
  }, []);

  const isAdmin = session?.role === "ADMIN";

  const toggleVerify = (id: string) => {
    if (!isAdmin) return;
    setProperties((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, isVerified: !p.isVerified } : p
      )
    );
  };

  return (
    <AuthGuard allowedRoles={["ADMIN", "DEVELOPER"]}>
    <div className="flex flex-col gap-6 w-full">
      <div className="rk-card p-5 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
            {isAdmin ? "Verifikasi Legalitas" : "Portofolio Developer"}
          </span>
          <span className="text-xs text-[#64748B]">Manajemen Properti RoomaKita</span>
        </div>
        <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
          {isAdmin
            ? "Verifikasi Sertifikat & Legalitas Properti"
            : `Proyek & Unit Milik ${session?.developerCompany || "Developer"}`}
        </h1>
        <p className="text-xs text-[#64748B]">
          {isAdmin
            ? "Validasi sertifikat SHM/HGB dan status tayang proyek sebelum tampil di katalog publik RoomaKita."
            : "Kelola daftar proyek perumahan, ketersediaan kavling, dan akses Siteplan Studio."}
        </p>
      </div>

      <div className="rk-card flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0]">
          <h2 className="text-sm font-bold text-[#0F172A] tracking-tight">
            Daftar Properti Pengembang ({properties.length} Unit Terdaftar)
          </h2>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#475569] uppercase font-semibold text-[11px] border-b border-[#E2E8F0]">
                <th className="py-2.5 px-4">Unit & Pengembang</th>
                <th className="py-2.5 px-4">Tipe Sertifikat</th>
                <th className="py-2.5 px-4">Harga Unit</th>
                <th className="py-2.5 px-4">Status Verifikasi</th>
                <th className="py-2.5 px-4 text-right">Tindakan Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {properties.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                  <td className="py-3 px-4">
                    <span className="font-semibold text-[#0F172A] block leading-tight">{p.title}</span>
                    <span className="text-[11px] text-[#64748B]">{p.developer} • {getSiteplanStats(p.id).available}/{getSiteplanStats(p.id).total} kavling tersedia</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
                      {p.certificateType}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-[#0F172A] num-tabular">
                    {formatRupiah(p.price)}
                  </td>
                  <td className="py-3 px-4">
                    {p.isVerified ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium text-[11px] border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Terverifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium text-[11px] border border-amber-200">
                        <AlertTriangle className="w-3 h-3 text-amber-600" /> Belum Verifikasi
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Link
                        href={`/listing/${p.id}/siteplan/builder`}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#E6F5FC] text-[#0091DA] hover:bg-[#0091DA] hover:text-white border border-[#B3E2FA] transition-colors inline-flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3" /> Studio
                      </Link>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => toggleVerify(p.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                            p.isVerified
                              ? "bg-white text-rose-700 hover:bg-rose-50 border border-rose-200"
                              : "bg-[#0091DA] text-white hover:bg-[#007AB8]"
                          }`}
                        >
                          {p.isVerified ? "Cabut Status" : "Verifikasi Sertifikat"}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
    </AuthGuard>
  );
}
