"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { Search, ChevronRight, ChevronDown, Headphones, HelpCircle } from "lucide-react";

const HELP_ITEMS = [
  {
    id: "daftar",
    title: "Cara mendaftar di RoomaKita",
    body: "Klik tombol Login di kanan atas lalu pilih Daftar sekarang. Pilih peran akun Customer / Member atau Developer, isi nama lengkap, email aktif, dan kata sandi untuk langsung masuk ke dashboard Anda.",
  },
  {
    id: "siteplan",
    title: "Cara menggunakan siteplan",
    body: "Buka halaman Siteplan dari menu navigasi atas atau dari kartu properti. Pilih Cluster A/B/C, klik kavling berwarna hijau (Tersedia) untuk melihat luas tanah, luas bangunan, serta tombol Ajukan Penawaran atau Booking Unit.",
  },
  {
    id: "komisi",
    title: "Informasi komisi dan affiliate",
    body: "Setiap member terverifikasi memperoleh Link Affiliate pribadi. Komisi properti dialokasikan secara transparan melalui jaringan 5 level dan tercatat pada halaman Komisi Saya serta Buku Besar.",
  },
  {
    id: "kontak",
    title: "Kontak bantuan",
    body: "Tim Layanan Pelanggan RoomaKita beroperasi Senin–Minggu pukul 08.00–20.00 WIB. Anda juga dapat menghubungi asisten virtual atau eskalasi ke CS Manusia langsung melalui tombol di pojok kanan bawah.",
  },
];

export default function BantuanPage() {
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>("daftar");
  const [contactMsg, setContactMsg] = useState(false);

  const filtered = HELP_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.body.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F4F9FE]">
      <Navbar />

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 md:px-8 py-8 md:py-12">
        <div className="rk-card p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Help List (Matching showcase4/12_Support-Bantuan.png) */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
                Pusat Bantuan
              </h1>
              <p className="text-xs text-[#64748B] mt-1">
                Temukan jawaban atas pertanyaan Anda
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari bantuan..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0091DA]"
              />
            </div>

            <div className="flex flex-col gap-2.5">
              {filtered.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#DCEBF7] bg-[#F4F9FE] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#E6F5FC] transition-colors"
                    >
                      <span className="flex items-center gap-2.5 text-xs font-bold text-[#0F172A]">
                        <HelpCircle className="w-4 h-4 text-[#0091DA] shrink-0" />
                        {item.title}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#0091DA] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3.5 pt-2 text-xs text-[#64748B] leading-relaxed bg-white border-t border-[#DCEBF7]">
                        {item.body}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Bright Sky CS Card */}
          <div className="lg:col-span-5 bg-[#E6F5FC] border border-[#B3E2FA] rounded-2xl p-6 text-[#0F172A] flex flex-col items-center text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white border-4 border-[#0091DA]/25 flex items-center justify-center">
              <Headphones className="w-9 h-9 text-[#0091DA]" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-[#0F172A]">Butuh Bantuan Langsung?</h2>
              <p className="text-xs text-[#475569] leading-relaxed">
                Tim CS RoomaKita siap membantu proses pendaftaran, siteplan kavling, maupun pelacakan KPR Anda.
              </p>
            </div>
            {contactMsg ? (
              <div className="w-full p-3 rounded-xl bg-white border border-[#B3E2FA] text-xs font-semibold text-[#0091DA]">
                Silakan klik ikon Customer Service di pojok kanan bawah untuk terhubung langsung.
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setContactMsg(true)}
                className="w-full py-2.5 rounded-xl rk-btn-primary text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                Hubungi Kami
              </button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
