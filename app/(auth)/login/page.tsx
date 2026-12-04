"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { RoomaKitaLogo } from "@/components/shared/RoomaKitaLogo";
import {
  ArrowRight,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  User,
} from "lucide-react";
import { setAuthSession } from "@/lib/auth";
import { getHomeRouteByRole } from "@/lib/session-token";
import { INITIAL_PROPERTIES } from "@/lib/data";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [loading, setLoading] = useState(false);

  const heroImg = INITIAL_PROPERTIES[0]?.imageUrl;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim()) {
      setErrorMsg("Email atau username wajib diisi.");
      return;
    }
    if (!password) {
      setErrorMsg("Kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          rememberMe,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Email/username atau kata sandi tidak valid.");
        setLoading(false);
        return;
      }

      setAuthSession(json.user);
      const redirectTo = searchParams.get("redirect");
      const safeRedirect =
        redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : getHomeRouteByRole(json.user.role);

      router.replace(safeRedirect);
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[920px] mx-auto rk-card overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-xl">
      {/* Left Royal Blue Panel (Exact match to showcase4/05_Login.png) */}
      <div className="md:col-span-5 rk-banner-navy text-white p-6 md:p-8 flex flex-col justify-between gap-6 border-b-4 md:border-b-0 md:border-r-4 border-[#F5B731]">
        <div className="space-y-4">
          <Link href="/" className="inline-flex">
            <RoomaKitaLogo variant="white" size="lg" />
          </Link>

          <div className="space-y-1.5">
            <p className="text-lg font-extrabold leading-snug tracking-tight">
              Share the Marketplace,
              <br />
              <span className="text-[#F5B731]">Not the Product.</span>
            </p>
          </div>
        </div>

        {heroImg && (
          <div className="hidden md:block rounded-2xl overflow-hidden border-2 border-white/25 shadow-md">
            <img
              src={heroImg}
              alt="Properti RoomaKita"
              className="w-full h-44 object-cover"
            />
          </div>
        )}
      </div>

      {/* Right White Form Card */}
      <div className="md:col-span-7 bg-white p-6 sm:p-8 md:p-10 flex flex-col justify-center gap-5">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Masuk ke Akun Anda
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Silakan login untuk melanjutkan
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Email atau Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-identifier"
                type="text"
                autoComplete="username"
                required
                placeholder="nama@email.com atau username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full text-sm bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl pl-10 pr-3.5 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0091DA] focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl pl-10 pr-10 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0091DA] focus:bg-white transition-colors"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[#64748B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#CBD5E1] accent-[#0091DA]"
              />
              <span>Ingat saya</span>
            </label>
            <button
              type="button"
              onClick={() => setForgotNotice((v) => !v)}
              className="font-bold text-[#0091DA] hover:underline cursor-pointer"
            >
              Lupa kata sandi?
            </button>
          </div>

          {forgotNotice && (
            <div className="p-2.5 rounded-xl bg-[#E6F5FC] border border-[#B3E2FA] text-[11px] text-[#0F172A]">
              Untuk pemulihan akses atau reset kata sandi, kunjungi{" "}
              <Link href="/bantuan" className="font-bold text-[#0091DA] underline">
                Pusat Bantuan RoomaKita
              </Link>
              .
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl rk-btn-primary disabled:opacity-60 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <span>{loading ? "Memverifikasi..." : "Masuk"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="pt-4 border-t border-[#DCEBF7] text-center">
          <p className="text-xs text-[#64748B]">
            Belum memiliki akun?{" "}
            <Link href="/register" className="font-bold text-[#0091DA] hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F4F9FE]">
      <Navbar />
      <main className="flex-1 w-full px-4 py-8 md:py-14 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="w-full max-w-[920px] h-[440px] bg-white rounded-2xl border border-[#DCEBF7] animate-pulse" />
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
