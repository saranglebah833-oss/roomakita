"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { RoomaKitaLogo } from "@/components/shared/RoomaKitaLogo";
import {
  ArrowRight,
  User,
  Building,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { setAuthSession, UserRole } from "@/lib/auth";
import { INITIAL_PROPERTIES } from "@/lib/data";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("USER");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [salokaId, setSalokaId] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const heroImg = INITIAL_PROPERTIES[1]?.imageUrl || INITIAL_PROPERTIES[0]?.imageUrl;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim()) {
      setErrorMsg("Nama lengkap wajib diisi.");
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg("Format alamat email tidak valid.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          salokaId: salokaId.trim() || email.trim().split("@")[0],
          password,
          role: role === "DEVELOPER" ? "DEVELOPER" : "USER",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Gagal mendaftar.");
        setLoading(false);
        return;
      }

      setAuthSession(json.user);
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.replace(json.user.role === "DEVELOPER" ? "/developer" : "/dashboard");
      }, 600);
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F4F9FE]">
      <Navbar />

      <main className="flex-1 w-full px-4 py-8 md:py-12 flex items-center justify-center">
        <div className="w-full max-w-[960px] mx-auto rk-card overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-lg">
          {/* Left Royal Blue Brand Panel */}
          <div className="md:col-span-5 rk-banner-navy text-white p-6 md:p-8 flex flex-col justify-between gap-6 border-b-4 md:border-b-0 md:border-r-4 border-[#F5B731]">
            <div className="space-y-4">
              <Link href="/" className="inline-flex">
                <RoomaKitaLogo variant="white" size="lg" />
              </Link>
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold leading-snug tracking-tight">
                  Bergabung dengan <span className="text-[#F5B731]">RoomaKita</span>
                </h2>
                <p className="text-xs text-slate-200 leading-relaxed pt-1">
                  Dapatkan akses ke berbagai fitur menarik dan peluang komisi terbaik.
                </p>
              </div>
            </div>

            {heroImg && (
              <div className="hidden md:block rounded-xl overflow-hidden border-2 border-white/20 shadow-md">
                <img src={heroImg} alt="RoomaKita" className="w-full h-40 object-cover" />
              </div>
            )}

            <div className="text-[11px] text-slate-200 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Akun terlindungi dengan hashing password scrypt</span>
            </div>
          </div>

          {/* Right White Form */}
          <div className="md:col-span-7 bg-white p-6 sm:p-8 flex flex-col justify-center gap-5">
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Daftar Akun Baru
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                Mulai perjalanan properti Anda bersama RoomaKita.
              </p>
            </div>

            {success ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex flex-col items-center text-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
                <span className="font-bold text-sm">Pendaftaran Berhasil!</span>
                <p className="text-xs text-emerald-700">
                  Mengalihkan Anda ke {role === "DEVELOPER" ? "Dashboard Developer" : "Dashboard Member"}...
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3.5">
                {errorMsg && (
                  <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-[#0F172A] block">Pilih Peran Akun</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole("USER")}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${role === "USER"
                        ? "bg-[#0091DA] text-white border-[#0091DA]"
                        : "bg-[#F4F9FE] text-[#64748B] border-[#DCEBF7] hover:border-[#0091DA]"
                        }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      Customer / Member
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("DEVELOPER")}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${role === "DEVELOPER"
                        ? "bg-[#0091DA] text-white border-[#0091DA]"
                        : "bg-[#F4F9FE] text-[#64748B] border-[#DCEBF7] hover:border-[#0091DA]"
                        }`}
                    >
                      <Building className="w-3.5 h-3.5" />
                      Developer
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Nama Lengkap / Perusahaan</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap sesuai KTP"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#0F172A]">Email Aktif</label>
                    <input
                      type="email"
                      required
                      placeholder="nama@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#0F172A]">Nomor WhatsApp</label>
                    <input
                      type="tel"
                      required
                      placeholder="08123456789"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Username / ID</label>
                  <input
                    type="text"
                    required
                    placeholder="username_anda"
                    value={salokaId}
                    onChange={(e) => setSalokaId(e.target.value)}
                    className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#0F172A]">Kata Sandi</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="Minimal 6 karakter"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl pl-3.5 pr-9 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#0F172A]">Konfirmasi Kata Sandi</label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Ulangi kata sandi"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA] focus:bg-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl rk-btn-primary text-white text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2 shadow-xs"
                >
                  <span>{loading ? "Membuat Akun..." : "Daftar Sekarang"}</span>
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            )}

            <div className="text-center pt-3 border-t border-[#DCEBF7] text-xs text-[#64748B]">
              Sudah punya akun?{" "}
              <Link href="/login" className="text-[#0091DA] font-bold hover:underline">
                Masuk di sini
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
