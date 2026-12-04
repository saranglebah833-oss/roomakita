"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { getAuthSession, AuthSession } from "@/lib/auth";
import { Award, CheckCircle2, Lock, Mail, Phone, ShieldCheck, UserCheck } from "lucide-react";

type ProfileTab = "Informasi Pribadi" | "Informasi Akun" | "Keamanan";

export default function MemberProfilPage() {
  const { showToast } = useFavoriteModal();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>("Informasi Pribadi");

  const [fullName, setFullName] = useState("Andi Pratama");
  const [email, setEmail] = useState("andi.pratama@email.com");
  const [phone, setPhone] = useState("+62 812-8899-4410");
  const [city, setCity] = useState("Jakarta Selatan");
  const [address, setAddress] = useState("Jl. Kemang Raya No. 48, Jakarta Selatan");
  const [bankAccount, setBankAccount] = useState("Bank BCA •••• 8291 (a.n Andi Pratama)");
  const [twoFaEnabled, setTwoFaEnabled] = useState(true);

  useEffect(() => {
    const s = getAuthSession();
    setSession(s);
    if (s) {
      setFullName(s.fullName || "Andi Pratama");
      setEmail(s.email || "andi.pratama@email.com");
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Berhasil!", "Data profil Anda berhasil disimpan.");
  };

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[1040px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Profil Saya</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Kelola data pribadi, rekening pencairan komisi, dan verifikasi e-KYC
            </p>
          </div>
          <Link
            href="/kyc"
            className="px-4 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <ShieldCheck className="w-4 h-4" /> Buka e-KYC &amp; NPWP
          </Link>
        </header>

        <section className="rk-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#0091DA] text-white font-extrabold text-xl flex items-center justify-center shrink-0">
                {fullName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-extrabold text-[#0F172A]">{fullName}</h2>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">
                    <Award className="w-3 h-3" /> Member Gold
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-1 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#0091DA]" /> {email}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold self-start sm:self-auto">
              <CheckCircle2 className="w-4 h-4" /> e-KYC Terverifikasi
            </div>
          </div>

          <div className="flex items-center gap-6 border-b border-[#E2E8F0] mt-4 overflow-x-auto">
            {(["Informasi Pribadi", "Informasi Akun", "Keamanan"] as ProfileTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-xs font-bold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab
                    ? "border-[#0091DA] text-[#0091DA]"
                    : "border-transparent text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="pt-5 space-y-4">
            {activeTab === "Informasi Pribadi" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Nama Lengkap</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Nomor Telepon / WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Kota Domisili</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Alamat Lengkap</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
              </div>
            )}

            {activeTab === "Informasi Akun" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">ID Member RoomaKita</label>
                  <input
                    type="text"
                    readOnly
                    value={session?.salokaId || "andi_pratama"}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#E6F5FC] border border-[#DCEBF7] rounded-xl text-[#64748B] font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Tier Lisensi Affiliate</label>
                  <div className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] font-bold flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-[#0091DA]" /> Member Gold (Multi-Level Aktif)
                  </div>
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-[#0F172A]">Rekening Pencairan Komisi</label>
                  <input
                    type="text"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
              </div>
            )}

            {activeTab === "Keamanan" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Lock className="w-4 h-4 text-[#0091DA] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-xs font-bold text-[#0F172A] block">
                        Autentikasi Dua Faktor (2FA)
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        Lindungi penarikan komisi dengan verifikasi OTP setiap sesi penting.
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTwoFaEnabled((v) => !v)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                      twoFaEnabled
                        ? "bg-emerald-600 text-white"
                        : "bg-[#E2E8F0] text-[#475569]"
                    }`}
                  >
                    {twoFaEnabled ? "Aktif" : "Nonaktif"}
                  </button>
                </div>
                <Link
                  href="/pengaturan"
                  className="inline-flex text-xs font-bold text-[#0091DA] hover:underline"
                >
                  Kelola password dan notifikasi di halaman Pengaturan →
                </Link>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="rk-btn-primary text-white rounded-xl px-6 py-2.5 text-xs font-bold cursor-pointer transition-colors"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </section>
      </div>
    </AuthGuard>
  );
}
