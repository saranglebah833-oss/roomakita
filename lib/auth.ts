"use client";

export type UserRole = "USER" | "DEVELOPER" | "ADMIN";

export interface AuthSession {
  salokaId: string;
  fullName: string;
  role: UserRole;
  email: string;
  password?: string;
  developerCompany?: string;
  deskripsi?: string;
}

export const DEMO_PITCH_ACCOUNTS: AuthSession[] = [
  {
    salokaId: "customer_demo",
    fullName: "Rudi Hermawan (Customer)",
    role: "USER",
    email: "customer@rumahkita.demo",
    password: "RumahKita123",
    deskripsi: "Eksplorasi Proyek, Siteplan Interaktif, & Pelacakan KPR",
  },
  {
    salokaId: "developer_demo",
    fullName: "PT Saloka Graha Perkasa",
    role: "DEVELOPER",
    email: "developer@rumahkita.demo",
    password: "RumahKita123",
    developerCompany: "PT Saloka Graha Perkasa",
    deskripsi: "Kelola Proyek Milik, Siteplan Studio, & Ketersediaan Kavling",
  },
  {
    salokaId: "admin_demo",
    fullName: "Hendra Wijaya (Admin)",
    role: "ADMIN",
    email: "admin@rumahkita.demo",
    password: "RumahKita123",
    deskripsi: "Tata Kelola Platform, Four-Eyes Approval, & Verifikasi Unit",
  },
];

export const DUMMY_ACCOUNTS: AuthSession[] = [
  ...DEMO_PITCH_ACCOUNTS,
  {
    salokaId: "saloka_sayyid",
    fullName: "Mochammad Sayyid",
    role: "USER",
    email: "sayyid.saloka@gmail.com",
    password: "RumahKita123",
    deskripsi: "Mitra Agen Referral & Komisi",
  },
  {
    salokaId: "admin_siti",
    fullName: "Siti Rahmawati",
    role: "ADMIN",
    email: "admin.siti@saloka.id",
    password: "RumahKita123",
    deskripsi: "Admin Legal & Four-Eyes Checker",
  },
];

export const USER_ACCOUNT = DEMO_PITCH_ACCOUNTS[0];
export const DEVELOPER_ACCOUNT = DEMO_PITCH_ACCOUNTS[1];
export const ADMIN_ACCOUNT = DEMO_PITCH_ACCOUNTS[2];

const STORAGE_KEY = "roomakita_auth_session";
const REGISTERED_USERS_KEY = "roomakita_registered_users";
const FAVORITES_KEY = "roomakita_favorites";
const KAVLING_FAV_KEY = "roomakita_fav_kavling";

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export function setAuthSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    window.dispatchEvent(new Event("auth-changed"));
  } catch {
    // ignore
  }
}

export function getRegisteredUsers(): AuthSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REGISTERED_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveRegisteredUser(user: AuthSession): { ok: boolean; error?: string } {
  if (typeof window === "undefined") return { ok: true };
  try {
    const existing = getRegisteredUsers();
    const dup = existing.find(
      (u) =>
        u.email.toLowerCase() === user.email.toLowerCase() ||
        u.salokaId.toLowerCase() === user.salokaId.toLowerCase()
    );
    if (dup) {
      return { ok: false, error: "Email atau Username sudah terdaftar. Silakan langsung masuk." };
    }
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify([...existing, user]));
    return { ok: true };
  } catch {
    return { ok: true };
  }
}

export function authenticateDemo(identifier: string, password: string): { ok: boolean; session?: AuthSession; error?: string } {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return { ok: false, error: "Email atau Username wajib diisi." };
  if (!password || password.length < 6) return { ok: false, error: "Kata sandi minimal 6 karakter." };

  const allAccounts = [...getRegisteredUsers(), ...DUMMY_ACCOUNTS];
  const matched = allAccounts.find(
    (a) => a.email.toLowerCase() === cleanId || a.salokaId.toLowerCase() === cleanId
  );

  if (matched) {
    if (matched.password && password !== matched.password) {
      return { ok: false, error: "Kata sandi salah. Periksa kembali kata sandi Anda." };
    }
    return { ok: true, session: matched };
  }

  return {
    ok: false,
    error: "Akun tidak ditemukan. Silakan daftar akun baru terlebih dahulu atau gunakan akun demo di bawah.",
  };
}

export function logout(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("auth-changed"));
  } catch {
    // ignore
  }
}

export function getSavedPropertyIds(): string[] {
  if (typeof window === "undefined") return ["prop-slk-b3-12", "prop-arunika-01"];
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : ["prop-slk-b3-12", "prop-arunika-01"];
  } catch {
    return ["prop-slk-b3-12", "prop-arunika-01"];
  }
}

export function toggleSavedPropertyId(id: string): string[] {
  const current = getSavedPropertyIds();
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  if (typeof window !== "undefined") {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("favorites-changed"));
  }
  return next;
}

export function getSavedKavlingIds(): string[] {
  if (typeof window === "undefined") return ["prop-slk-b3-12:RBGC1", "prop-arunika-01:RBGA4"];
  try {
    const raw = localStorage.getItem(KAVLING_FAV_KEY);
    return raw ? JSON.parse(raw) : ["prop-slk-b3-12:RBGC1", "prop-arunika-01:RBGA4"];
  } catch {
    return ["prop-slk-b3-12:RBGC1", "prop-arunika-01:RBGA4"];
  }
}

export function toggleSavedKavling(propertyId: string, kavlingId: string): string[] {
  const key = `${propertyId}:${kavlingId}`;
  const current = getSavedKavlingIds();
  const next = current.includes(key) ? current.filter((x) => x !== key) : [...current, key];
  if (typeof window !== "undefined") {
    localStorage.setItem(KAVLING_FAV_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("favorites-changed"));
  }
  return next;
}
