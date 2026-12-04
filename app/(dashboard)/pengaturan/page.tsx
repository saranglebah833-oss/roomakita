"use client";

import React, { useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { Bell, ChevronDown, ChevronRight, Globe, Lock, Shield } from "lucide-react";

type SectionKey = "password" | "notif" | "lang" | "privacy" | null;

export default function MemberPengaturanPage() {
  const { showToast } = useFavoriteModal();
  const [openKey, setOpenKey] = useState<SectionKey>("notif");

  const [oldPass, setOldPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [notifCommission, setNotifCommission] = useState(true);
  const [notifBooking, setNotifBooking] = useState(true);
  const [notifPromo, setNotifPromo] = useState(false);

  const [language, setLanguage] = useState("id");
  const [publicLeaderboard, setPublicLeaderboard] = useState(true);
  const [loginAlert, setLoginAlert] = useState(true);

  const toggle = (key: Exclude<SectionKey, null>) =>
    setOpenKey((cur) => (cur === key ? null : key));

  const saveSection = (msg: string) => {
    showToast("Berhasil!", msg);
  };

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[960px]">
        <header className="rk-card px-5 py-4">
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Pengaturan Akun</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Pantau dan sesuaikan kata sandi, notifikasi komisi, bahasa, serta privasi akun
          </p>
        </header>

        <section className="space-y-3">
          {/* 1. Ubah Password */}
          <div className="rk-card overflow-hidden">
            <button
              type="button"
              onClick={() => toggle("password")}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F4F9FE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-[#0F172A]">
                <span className="w-9 h-9 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </span>
                Ubah Password
              </span>
              {openKey === "password" ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
            </button>

            {openKey === "password" && (
              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8F0] space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="password"
                    value={oldPass}
                    onChange={(e) => setOldPass(e.target.value)}
                    placeholder="Password saat ini"
                    className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
                  />
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Password baru"
                    className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
                  />
                  <input
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    placeholder="Konfirmasi password baru"
                    className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOldPass("");
                    setNewPass("");
                    setConfirmPass("");
                    saveSection("Kata sandi berhasil diperbarui.");
                  }}
                  className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Simpan Password
                </button>
              </div>
            )}
          </div>

          {/* 2. Notifikasi */}
          <div className="rk-card overflow-hidden">
            <button
              type="button"
              onClick={() => toggle("notif")}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F4F9FE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-[#0F172A]">
                <span className="w-9 h-9 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </span>
                Notifikasi
              </span>
              {openKey === "notif" ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
            </button>

            {openKey === "notif" && (
              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8F0] space-y-3 text-xs">
                {[
                  {
                    label: "Notifikasi komisi masuk & pencairan dana",
                    checked: notifCommission,
                    onToggle: () => setNotifCommission((v) => !v),
                  },
                  {
                    label: "Update progres booking unit & KPR pembeli",
                    checked: notifBooking,
                    onToggle: () => setNotifBooking((v) => !v),
                  },
                  {
                    label: "Info proyek developer & promo cluster baru",
                    checked: notifPromo,
                    onToggle: () => setNotifPromo((v) => !v),
                  },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between gap-3 py-1.5 cursor-pointer"
                  >
                    <span className="font-semibold text-[#0F172A]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={item.onToggle}
                      className="w-4 h-4 accent-[#0091DA] cursor-pointer"
                    />
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => saveSection("Preferensi notifikasi berhasil disimpan.")}
                  className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer mt-1"
                >
                  Simpan Preferensi
                </button>
              </div>
            )}
          </div>

          {/* 3. Preferensi Bahasa */}
          <div className="rk-card overflow-hidden">
            <button
              type="button"
              onClick={() => toggle("lang")}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F4F9FE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-[#0F172A]">
                <span className="w-9 h-9 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Globe className="w-4 h-4" />
                </span>
                Preferensi Bahasa
              </span>
              {openKey === "lang" ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
            </button>

            {openKey === "lang" && (
              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8F0] space-y-3 text-xs">
                <div className="flex flex-wrap gap-3">
                  {[
                    { code: "id", label: "Bahasa Indonesia (IDR)" },
                    { code: "en", label: "English (IDR)" },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLanguage(opt.code)}
                      className={`px-4 py-2 rounded-xl font-bold border cursor-pointer ${
                        language === opt.code
                          ? "bg-[#0091DA] text-white border-[#0091DA]"
                          : "bg-[#F4F9FE] text-[#0F172A] border-[#DCEBF7]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => saveSection("Preferensi bahasa berhasil diterapkan.")}
                  className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Terapkan Bahasa
                </button>
              </div>
            )}
          </div>

          {/* 4. Privasi & Keamanan */}
          <div className="rk-card overflow-hidden">
            <button
              type="button"
              onClick={() => toggle("privacy")}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-[#F4F9FE] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-3 text-sm font-bold text-[#0F172A]">
                <span className="w-9 h-9 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </span>
                Privasi &amp; Keamanan
              </span>
              {openKey === "privacy" ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
            </button>

            {openKey === "privacy" && (
              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8F0] space-y-3 text-xs">
                <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                  <span className="font-semibold text-[#0F172A]">
                    Tampilkan performa di peringkat Team Network
                  </span>
                  <input
                    type="checkbox"
                    checked={publicLeaderboard}
                    onChange={() => setPublicLeaderboard((v) => !v)}
                    className="w-4 h-4 accent-[#0091DA] cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
                  <span className="font-semibold text-[#0F172A]">
                    Peringatan keamanan saat login perangkat baru
                  </span>
                  <input
                    type="checkbox"
                    checked={loginAlert}
                    onChange={() => setLoginAlert((v) => !v)}
                    className="w-4 h-4 accent-[#0091DA] cursor-pointer"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => saveSection("Pengaturan privasi & keamanan disimpan.")}
                  className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
                >
                  Simpan Pengaturan
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
