"use client";

export type UserRole = "USER" | "DEVELOPER" | "ADMIN" | "BANK";

export interface AuthSession {
  salokaId: string;
  fullName: string;
  role: UserRole;
  email: string;
  developerCompany?: string;
  bankId?: string;
  bankName?: string;
}

const STORAGE_KEY = "roomakita_auth_session";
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

export async function syncServerSession(): Promise<AuthSession | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.authenticated && json.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(json.user));
      window.dispatchEvent(new Event("auth-changed"));
      return json.user as AuthSession;
    }
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("auth-changed"));
    return null;
  } catch {
    return getAuthSession();
  }
}

export function logout(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("auth-changed"));
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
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
