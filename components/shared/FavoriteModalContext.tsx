"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { getSavedPropertyIds, toggleSavedPropertyId } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";

export interface FavoriteTargetProperty {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
}

interface FavoriteContextValue {
  savedIds: string[];
  openFavoriteModal: (prop: FavoriteTargetProperty) => void;
  showToast: (title: string, message: string) => void;
}

const FavoriteContext = createContext<FavoriteContextValue>({
  savedIds: [],
  openFavoriteModal: () => {},
  showToast: () => {},
});

export function useFavoriteModal() {
  return useContext(FavoriteContext);
}

export function FavoriteModalProvider({ children }: { children: React.ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [modalProp, setModalProp] = useState<FavoriteTargetProperty | null>(null);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  useEffect(() => {
    setSavedIds(getSavedPropertyIds());
    const onFav = () => setSavedIds(getSavedPropertyIds());
    window.addEventListener("favorites-changed", onFav);
    return () => window.removeEventListener("favorites-changed", onFav);
  }, []);

  const showToast = (title: string, message: string) => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 2800);
  };

  const openFavoriteModal = (prop: FavoriteTargetProperty) => {
    setModalProp(prop);
  };

  const handleConfirmSave = () => {
    if (!modalProp) return;
    const isAlreadySaved = savedIds.includes(modalProp.id);
    if (!isAlreadySaved) {
      const next = toggleSavedPropertyId(modalProp.id);
      setSavedIds(next);
    }
    setModalProp(null);
    showToast("Berhasil!", "Data berhasil disimpan.");
  };

  return (
    <FavoriteContext.Provider value={{ savedIds, openFavoriteModal, showToast }}>
      {children}

      {/* Modal Tambah ke Favorit (Matching showcase4/14_Modal-Notifikasi.png) */}
      {modalProp && (
        <div
          className="fixed inset-0 z-[100] bg-[#06245B]/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fav-modal-title"
        >
          <div className="bg-white rounded-2xl border border-[#DCEBF7] shadow-2xl max-w-md w-full p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 id="fav-modal-title" className="text-base font-extrabold text-[#0F172A]">
                Tambah ke Favorit
              </h3>
              <button
                type="button"
                onClick={() => setModalProp(null)}
                aria-label="Tutup"
                className="w-7 h-7 rounded-lg hover:bg-[#E6F5FC] text-[#64748B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3.5 p-2.5 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7]">
              <img
                src={modalProp.imageUrl}
                alt={modalProp.title}
                className="w-24 h-16 rounded-xl object-cover shrink-0 border border-white shadow-xs"
              />
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#0F172A] truncate">{modalProp.title}</p>
                <p className="text-sm font-extrabold text-[#0091DA] num-tabular mt-0.5">
                  {formatRupiah(modalProp.price)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setModalProp(null)}
                className="px-5 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0F172A] text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="px-6 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification (Matching showcase4/14_Modal-Notifikasi.png) */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[110] bg-white border-2 border-[#16A34A] rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3 max-w-sm"
        >
          <div className="w-9 h-9 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
            <Check className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-[#0F172A] leading-tight">{toast.title}</p>
            <p className="text-xs text-[#64748B] mt-0.5">{toast.message}</p>
          </div>
        </div>
      )}
    </FavoriteContext.Provider>
  );
}
