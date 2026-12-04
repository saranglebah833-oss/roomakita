"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  MessageCircle,
  Edit2,
  Save,
  Upload,
  RotateCcw,
  Heart,
  Maximize2,
  BedDouble,
  Bath,
  Share2,
} from "lucide-react";
import { DemoProperty, DemoKavling } from "@/lib/data";
import { getAuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import { KprCalculator } from "@/components/modules/KprCalculator";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";

interface Props {
  property: DemoProperty;
  kavlings: DemoKavling[];
}

export function PropertyDetailView({ property }: Props) {
  const storageKey = `prop_detail_${property.id}`;
  const { savedIds, openFavoriteModal, showToast } = useFavoriteModal();
  const isFav = savedIds.includes(property.id);

  // Default values based on Sikumbang & Reference Detail Properti
  const defaultData = {
    idLokasi: `PLI0320122026T002`,
    title: property.title,
    developer: property.developer,
    location: property.location,
    kantor: {
      alamat: "JALAN EMPAT LIMA BLOK C RT.02/01, NOMOR 84, PELAIHARI, SARANG HALANG",
      telp: "081348444888",
      email: "halo@roomakita.com",
      website: "roomakita.com",
      whatsapp: "628115170077",
    },
    fotos: {
      gerbang: property.imageUrl,
      rumahContoh: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
      posisiTengah: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    },
    tipeRumah: {
      nama: property.type,
      harga: property.price,
      luasBangunan: property.buildingArea,
      luasLahan: property.landArea,
      kamarTidur: property.bedrooms,
      kamarMandi: property.bathrooms,
      fotoDepan: property.imageUrl,
      fotoDenah: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
      spesifikasi: {
        atap: "Multiroof & Rangka Baja Ringan",
        dinding: "Bata hebel atau bata ringan diplester, acian dan dicat",
        lantaiPondasi: "Full Keramik 40x40 & Batu Gunung diplester",
      },
    },
  };

  const [data, setData] = useState(defaultData);
  const [isEditing, setIsEditing] = useState(false);
  const [canManage, setCanManage] = useState(false);
  const [heroUrl, setHeroUrl] = useState(property.imageUrl);

  // Load saved edits and check developer/admin edit authorization on mount
  useEffect(() => {
    const s = getAuthSession();
    setCanManage(s?.role === "DEVELOPER" || s?.role === "ADMIN");
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setData(JSON.parse(saved));
    } catch {
      // fallback to default
    }
  }, [storageKey]);

  const handleSave = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      setIsEditing(false);
      alert("Perubahan data berhasil disimpan!");
    } catch {
      alert("Gagal menyimpan ke penyimpanan lokal.");
    }
  };

  const handleReset = () => {
    if (confirm("Kembalikan data perumahan ke setelan awal?")) {
      setData(defaultData);
      localStorage.removeItem(storageKey);
      setIsEditing(false);
    }
  };

  const handleImageUpload = (field: "gerbang" | "rumahContoh" | "posisiTengah" | "fotoDepan" | "fotoDenah", file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      if (field === "fotoDepan" || field === "fotoDenah") {
        setData((prev) => ({
          ...prev,
          tipeRumah: { ...prev.tipeRumah, [field]: url },
        }));
      } else {
        setData((prev) => ({
          ...prev,
          fotos: { ...prev.fotos, [field]: url },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const galleryThumbnails = [
    data.fotos.gerbang,
    data.fotos.rumahContoh,
    data.fotos.posisiTengah,
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80",
  ];

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
    }
    showToast("Link Disalin!", "Tautan properti siap dibagikan.");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Developer / Admin Edit Toolbar (hidden from Guests and Members) */}
      {canManage && (
        <div className="rk-card p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-bold text-[#0F172A]">Mode Pengelolaan Data Perumahan</span>
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 rounded-xl text-xs text-[#64748B] hover:bg-slate-100 cursor-pointer"
                >
                  Batal
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-3 py-1.5 rounded-xl rk-btn-primary text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit &amp; Upload Data
              </button>
            )}
          </div>
        </div>
      )}

      {/* TOP TWO-COLUMN HERO (Exact match to showcase4/03_Detail-Properti & showcase2/03) */}
      <div className="rk-card p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Main Photo + 5 Thumbnails */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative h-[260px] sm:h-[340px] rounded-2xl overflow-hidden bg-[#E6F5FC] border border-[#DCEBF7]">
            <img src={heroUrl} alt={data.title} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() =>
                openFavoriteModal({
                  id: property.id,
                  title: data.title,
                  price: data.tipeRumah.harga,
                  imageUrl: heroUrl,
                })
              }
              aria-label="Tambah ke Favorit"
              className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-colors ${
                isFav
                  ? "bg-[#0091DA] text-white"
                  : "bg-white/95 text-[#0091DA] hover:bg-[#0091DA] hover:text-white"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {galleryThumbnails.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setHeroUrl(url)}
                className={`h-16 sm:h-20 rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                  heroUrl === url ? "border-[#0091DA] shadow-xs" : "border-transparent opacity-80 hover:opacity-100"
                }`}
              >
                <img src={url} alt={`${data.title} galeri ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Primary Detail Card */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div>
            {isEditing ? (
              <input
                type="text"
                value={data.title}
                onChange={(e) => setData({ ...data, title: e.target.value })}
                className="text-xl font-extrabold text-[#0F172A] border border-[#DCEBF7] p-2 rounded-xl w-full"
              />
            ) : (
              <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                {data.title}
              </h1>
            )}
            <p className="text-sm font-semibold text-[#64748B] mt-0.5">{data.location}</p>
            <p className="text-2xl font-extrabold text-[#0091DA] num-tabular mt-2">
              {formatRupiah(data.tipeRumah.harga)}
            </p>
          </div>

          {/* 4 Quick Spec Badges */}
          <div className="grid grid-cols-2 gap-2.5 py-3 border-y border-[#E6F5FC] text-xs font-bold text-[#0F172A]">
            <span className="inline-flex items-center gap-2 bg-[#F4F9FE] border border-[#DCEBF7] px-3 py-2 rounded-xl">
              <Maximize2 className="w-3.5 h-3.5 text-[#0091DA]" /> {data.tipeRumah.luasBangunan} m² Bangunan
            </span>
            <span className="inline-flex items-center gap-2 bg-[#F4F9FE] border border-[#DCEBF7] px-3 py-2 rounded-xl">
              <Maximize2 className="w-3.5 h-3.5 text-[#0091DA]" /> {data.tipeRumah.luasLahan} m² Tanah
            </span>
            <span className="inline-flex items-center gap-2 bg-[#F4F9FE] border border-[#DCEBF7] px-3 py-2 rounded-xl">
              <BedDouble className="w-3.5 h-3.5 text-[#0091DA]" /> {data.tipeRumah.kamarTidur} Kamar
            </span>
            <span className="inline-flex items-center gap-2 bg-[#F4F9FE] border border-[#DCEBF7] px-3 py-2 rounded-xl">
              <Bath className="w-3.5 h-3.5 text-[#0091DA]" /> {data.tipeRumah.kamarMandi} Kamar Mandi
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link
              href={`/booking/${property.id}`}
              className="w-full py-3 rounded-xl rk-btn-primary text-white text-xs font-extrabold text-center shadow-xs transition-all"
            >
              Ajukan Penawaran
            </Link>
            <button
              type="button"
              onClick={() =>
                openFavoriteModal({
                  id: property.id,
                  title: data.title,
                  price: data.tipeRumah.harga,
                  imageUrl: heroUrl,
                })
              }
              className="w-full py-2.5 rounded-xl bg-white hover:bg-[#F4F9FE] text-[#0F172A] border border-[#DCEBF7] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Heart className={`w-3.5 h-3.5 text-[#0091DA] ${isFav ? "fill-[#0091DA]" : ""}`} />
              Tambah ke Favorit
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Link
              href={`/listing/${property.id}/siteplan`}
              className="flex-1 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold text-center transition-colors"
            >
              Siteplan Interaktif
            </Link>
            <button
              type="button"
              onClick={handleShare}
              className="flex-1 py-2 rounded-xl bg-[#F4F9FE] hover:bg-[#E6F5FC] text-[#0F172A] border border-[#DCEBF7] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" /> Bagikan
            </button>
          </div>
        </div>
      </div>

      {/* DESKRIPSI, FASILITAS & LOKASI PROPERTI (Matching showcase4/03_Detail-Properti) */}
      <div className="rk-card p-5 md:p-6 flex flex-col gap-5">
        <div className="space-y-1.5">
          <h2 className="text-sm font-extrabold text-[#0F172A]">Deskripsi</h2>
          <p className="text-xs text-[#64748B] leading-relaxed">
            {property.description ||
              "Rumah modern dengan desain minimalis dan lokasi strategis di dalam cluster. Cocok untuk keluarga muda."}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-extrabold text-[#0F172A]">Fasilitas</h2>
          <div className="flex flex-wrap gap-2">
            {(property.features || ["Taman", "Keamanan 24 Jam", "Area Parkir"]).map((f) => (
              <span
                key={f}
                className="px-3.5 py-1.5 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] text-xs font-semibold text-[#0F172A]"
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-[#E6F5FC]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#0F172A]">Lokasi Properti</h2>
            <Link
              href={`/listing/${property.id}/siteplan`}
              className="text-xs font-bold text-[#0091DA] hover:underline"
            >
              Lihat Peta Lengkap →
            </Link>
          </div>
          <div className="h-44 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex flex-col items-center justify-center gap-2 text-center p-4">
            <MapPin className="w-7 h-7 text-[#EF4444]" />
            <span className="text-xs font-bold text-[#0F172A]">{data.location}</span>
            <span className="text-[11px] text-[#64748B]">Pengembang: {data.developer}</span>
          </div>
        </div>
      </div>

      {/* KANTOR PEMASARAN matching Screenshot 5 */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-xs flex flex-col gap-3">
        <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">Kantor Pemasaran</h3>
        <div className="flex flex-col gap-1 text-xs text-[#0F172A]">
          {isEditing ? (
            <textarea
              value={data.kantor.alamat}
              onChange={(e) => setData({ ...data, kantor: { ...data.kantor, alamat: e.target.value } })}
              rows={2}
              className="border border-[#E2E8F0] p-2 rounded text-xs w-full"
            />
          ) : (
            <p className="font-medium text-[#64748B]">{data.kantor.alamat}</p>
          )}

          <div className="flex items-center gap-2 mt-2">
            <Phone className="w-3.5 h-3.5 text-[#0099E5]" />
            <span className="text-[#64748B]">Telp :</span>
            {isEditing ? (
              <input
                type="text"
                value={data.kantor.telp}
                onChange={(e) => setData({ ...data, kantor: { ...data.kantor, telp: e.target.value } })}
                className="border border-[#E2E8F0] px-2 py-0.5 rounded text-xs"
              />
            ) : (
              <span className="font-semibold">{data.kantor.telp}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-[#0099E5]" />
            <span className="text-[#64748B]">Email :</span>
            {isEditing ? (
              <input
                type="text"
                value={data.kantor.email}
                onChange={(e) => setData({ ...data, kantor: { ...data.kantor, email: e.target.value } })}
                className="border border-[#E2E8F0] px-2 py-0.5 rounded text-xs"
              />
            ) : (
              <span className="font-semibold">{data.kantor.email}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-[#0099E5]" />
            <span className="text-[#64748B]">Website :</span>
            {isEditing ? (
              <input
                type="text"
                value={data.kantor.website}
                onChange={(e) => setData({ ...data, kantor: { ...data.kantor, website: e.target.value } })}
                className="border border-[#E2E8F0] px-2 py-0.5 rounded text-xs"
              />
            ) : (
              <span className="font-semibold">{data.kantor.website}</span>
            )}
          </div>
        </div>

        <div className="mt-2">
          <a
            href={`https://wa.me/${data.kantor.whatsapp}?text=Halo%20saya%20tertarik%20dengan%20${encodeURIComponent(data.title)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Kantor Pemasaran
          </a>
        </div>
      </div>

      {/* TIPE RUMAH matching Screenshot 5 */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-xs flex flex-col gap-4">
        <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">Tipe Rumah</h3>

        <div className="flex flex-col gap-4">
          <h4 className="text-sm font-bold text-[#0F172A]">
            1. {data.tipeRumah.nama}
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Foto Rumah Tampak Depan */}
            <div className="md:col-span-4 flex flex-col gap-1.5">
              <div className="relative rounded-lg overflow-hidden h-56 bg-[#E2E8F0] border border-[#E2E8F0]">
                <img src={data.tipeRumah.fotoDepan} alt="Foto Rumah" className="w-full h-full object-cover" />
                {isEditing && (
                  <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-xs font-bold cursor-pointer hover:bg-black/60">
                    <Upload className="w-4 h-4 mb-1" /> Ganti Tampak Depan
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload("fotoDepan", e.target.files[0])}
                    />
                  </label>
                )}
              </div>
              <p className="text-[11px] text-[#64748B] text-center">Foto Rumah Tampak Depan</p>
            </div>

            {/* Foto Denah Rencana Arsitektur */}
            <div className="md:col-span-4 flex flex-col gap-1.5">
              <div className="relative rounded-lg overflow-hidden h-56 bg-white border border-[#E2E8F0] p-2 flex items-center justify-center">
                <img src={data.tipeRumah.fotoDenah} alt="Denah Rencana" className="max-h-full max-w-full object-contain" />
                {isEditing && (
                  <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-xs font-bold cursor-pointer hover:bg-black/60">
                    <Upload className="w-4 h-4 mb-1" /> Ganti Denah Rencana
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload("fotoDenah", e.target.files[0])}
                    />
                  </label>
                )}
              </div>
              <p className="text-[11px] text-[#64748B] text-center">Denah Rencana & Tata Ruang</p>
            </div>

            {/* Spek & Harga Info */}
            <div className="md:col-span-4 flex flex-col gap-2.5 text-xs text-[#0F172A]">
              <div className="pb-2 border-b border-[#E2E8F0]">
                <span className="text-[#64748B] block text-[11px]">Harga :</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={data.tipeRumah.harga}
                    onChange={(e) => setData({ ...data, tipeRumah: { ...data.tipeRumah, harga: Number(e.target.value) } })}
                    className="border border-[#E2E8F0] p-1 rounded text-xs w-full font-bold"
                  />
                ) : (
                  <span className="text-base font-extrabold text-[#0099E5]">
                    {formatRupiah(data.tipeRumah.harga)}
                  </span>
                )}
              </div>

              <div>
                <span className="text-[#64748B] block text-[11px]">Luas Bangunan :</span>
                <span className="font-semibold">{data.tipeRumah.luasBangunan} m²</span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[11px]">Luas Lahan :</span>
                <span className="font-semibold">{data.tipeRumah.luasLahan} m²</span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[11px]">Kamar Tidur :</span>
                <span className="font-semibold">{data.tipeRumah.kamarTidur}</span>
              </div>

              <div>
                <span className="text-[#64748B] block text-[11px]">Kamar Mandi :</span>
                <span className="font-semibold">{data.tipeRumah.kamarMandi}</span>
              </div>
            </div>
          </div>

          {/* Spesifikasi Teknis matching Screenshot 5 */}
          <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex flex-col gap-2">
            <h5 className="text-xs font-bold text-[#0F172A]">Spesifikasi Teknis</h5>
            <div className="flex flex-col gap-1.5 text-xs">
              <div>
                <p className="font-semibold text-[#0F172A]">a. Atap</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={data.tipeRumah.spesifikasi.atap}
                    onChange={(e) => setData({ ...data, tipeRumah: { ...data.tipeRumah, spesifikasi: { ...data.tipeRumah.spesifikasi, atap: e.target.value } } })}
                    className="border border-[#E2E8F0] p-1 rounded text-xs w-full"
                  />
                ) : (
                  <p className="text-[#64748B]">{data.tipeRumah.spesifikasi.atap}</p>
                )}
              </div>

              <div>
                <p className="font-semibold text-[#0F172A]">b. Dinding</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={data.tipeRumah.spesifikasi.dinding}
                    onChange={(e) => setData({ ...data, tipeRumah: { ...data.tipeRumah, spesifikasi: { ...data.tipeRumah.spesifikasi, dinding: e.target.value } } })}
                    className="border border-[#E2E8F0] p-1 rounded text-xs w-full"
                  />
                ) : (
                  <p className="text-[#64748B]">{data.tipeRumah.spesifikasi.dinding}</p>
                )}
              </div>

              <div>
                <p className="font-semibold text-[#0F172A]">c. Lantai & Pondasi</p>
                {isEditing ? (
                  <input
                    type="text"
                    value={data.tipeRumah.spesifikasi.lantaiPondasi}
                    onChange={(e) => setData({ ...data, tipeRumah: { ...data.tipeRumah, spesifikasi: { ...data.tipeRumah.spesifikasi, lantaiPondasi: e.target.value } } })}
                    className="border border-[#E2E8F0] p-1 rounded text-xs w-full"
                  />
                ) : (
                  <p className="text-[#64748B]">{data.tipeRumah.spesifikasi.lantaiPondasi}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPR Calculator & Direct Booking Action */}
      <KprCalculator propertyPrice={data.tipeRumah.harga} />
    </div>
  );
}

