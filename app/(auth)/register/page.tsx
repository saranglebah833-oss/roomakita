"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import {
  ArrowRight,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Lock,
  Building,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import { setAuthSession, saveRegisteredUser, AuthSession, UserRole } from "@/lib/auth";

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

  const handleRegister = (e: React.FormEvent) => {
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
    const newSession: AuthSession = {
      salokaId: salokaId || `user_${Date.now().toString().slice(-4)}`,
      fullName: fullName.trim(),
      role,
      email: email.trim(),
      password,
      developerCompany: role === "DEVELOPER" ? "PT Saloka Graha Perkasa" : undefined,
      deskripsi:
        role === "ADMIN"
          ? "Admin Pengembang & Tim Legal"
          : role === "DEVELOPER"
          ? "Pengembang Perumahan Terverifikasi"
          : "Konsumen Pembeli & Pelacak KPR",
    };

    const regResult = saveRegisteredUser(newSession);
    if (!regResult.ok) {
      setErrorMsg(regResult.error || "Gagal mendaftar.");
      setLoading(false);
      return;
    }

    setAuthSession(newSession);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.push(role === "ADMIN" ? "/approvals" : role === "DEVELOPER" ? "/properties" : "/dashboard");
      }, 900);
    }, 500);
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 w-full max-w-lg mx-auto px-4 py-8 md:py-12 flex flex-col justify-center">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 sm:p-8 shadow-xs flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col gap-1.5 pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#F8FAFC] text-[#006397] border border-[#E2E8F0]">
                Registrasi Akun
              </span>
              <span className="text-xs text-[#64748B]">Ekosistem RoomaKita</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
              Daftar Akun Baru
            </h1>
            <p className="text-xs text-[#64748B]">
              Pilih peran Anda dan nikmati pelacakan KPR 8 tahap transparan & portal developer.
            </p>
          </div>

          {success ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex flex-col items-center text-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 animate-bounce" />
              <span className="font-bold text-sm">Pendaftaran Berhasil!</span>
              <p className="text-xs text-emerald-700">
                Mengalihkan Anda ke {role === "ADMIN" ? "Dashboard Admin Back-Office" : "Dashboard Pengguna"}...
              </p>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Role Selection */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-[#0F172A]">
                  Pilih Peran Akun (Role)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole("USER")}
                    className={`py-2 px-2 rounded-md text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === "USER"
                        ? "bg-[#005CE6] text-white border-[#005CE6] shadow-xs"
                        : "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    Customer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("DEVELOPER")}
                    className={`py-2 px-2 rounded-md text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === "DEVELOPER"
                        ? "bg-[#005CE6] text-white border-[#005CE6] shadow-xs"
                        : "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <Building className="w-3.5 h-3.5" />
                    Developer
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("ADMIN")}
                    className={`py-2 px-2 rounded-md text-[11px] font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                      role === "ADMIN"
                        ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                        : "bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#0F172A]">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Rudi Hermawan"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Alamat Email</label>
                  <input
                    type="email"
                    required
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Nomor WhatsApp</label>
                  <input
                    type="tel"
                    required
                    placeholder="08123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
                  />
                </div>
              </div>

              {/* Saloka ID & Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-[#0F172A]">Username / ID</label>
                <input
                  type="text"
                  required
                  placeholder="user_roomakita"
                  value={salokaId}
                  onChange={(e) => setSalokaId(e.target.value)}
                  className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Kata Sandi</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="Minimal 6 karakter"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md pl-3 pr-9 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[#0F172A]">Konfirmasi Sandi</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Ulangi kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 w-full py-2.5 rounded-md bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? "Membuat Akun..." : "Daftar Sekarang"}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-3 border-t border-[#E2E8F0] text-center text-xs text-[#64748B]">
                Sudah memiliki akun terdaftar?{" "}
                <Link href="/login" className="text-[#0099E5] font-bold hover:underline">
                  Masuk di sini
                </Link>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

