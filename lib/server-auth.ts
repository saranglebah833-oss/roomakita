import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
  type UserRole,
} from "@/lib/session-token";

export interface ServerUserRecord {
  salokaId: string;
  fullName: string;
  role: UserRole;
  email: string;
  passwordHash: string;
  developerCompany?: string;
  bankId?: string;
  bankName?: string;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

const g = globalThis as typeof globalThis & {
  __roomakitaAuthUsers?: ServerUserRecord[];
};

function getInitialSeedUsers(): ServerUserRecord[] {
  const defaultSeedPass = process.env.SEED_DEFAULT_PASSWORD || "RumahKita123";
  return [
    {
      salokaId: "customer_demo",
      fullName: "Andi Pratama",
      role: "USER",
      email: "customer@rumahkita.demo",
      passwordHash: hashPassword(defaultSeedPass),
    },
    {
      salokaId: "andi_pratama",
      fullName: "Andi Pratama",
      role: "USER",
      email: "andi.pratama@email.com",
      passwordHash: hashPassword(defaultSeedPass),
    },
    {
      salokaId: "developer_demo",
      fullName: "PT Denisa",
      role: "DEVELOPER",
      email: "developer@rumahkita.demo",
      passwordHash: hashPassword(defaultSeedPass),
      developerCompany: "PT Denisa",
    },
    {
      salokaId: "parahyangan_estate",
      fullName: "Parahyangan Estate Sindanggalih",
      role: "DEVELOPER",
      email: "parahyangan@roomakita.com",
      passwordHash: hashPassword(process.env.PARAHYANGAN_DEV_PASSWORD || defaultSeedPass),
      developerCompany: "PT Eco Property Indonesia",
    },
    {
      salokaId: "admin_demo",
      fullName: "Hendra Wijaya (Admin)",
      role: "ADMIN",
      email: "admin@rumahkita.demo",
      passwordHash: hashPassword(defaultSeedPass),
    },
    {
      salokaId: "saloka_sayyid",
      fullName: "Mochammad Sayyid",
      role: "USER",
      email: "sayyid.saloka@gmail.com",
      passwordHash: hashPassword(defaultSeedPass),
    },
    {
      salokaId: "admin_siti",
      fullName: "Siti Rahmawati",
      role: "ADMIN",
      email: "admin.siti@saloka.id",
      passwordHash: hashPassword(defaultSeedPass),
    },
    {
      salokaId: "bank_demo",
      fullName: "Admin Bank Demo Nusantara",
      role: "BANK",
      email: "bank@rumahkita.demo",
      passwordHash: hashPassword(defaultSeedPass),
      bankId: "bank-demo-nusantara",
      bankName: "Bank Demo Nusantara",
    },
    {
      salokaId: "bank2_demo",
      fullName: "Admin Bank Demo Sejahtera",
      role: "BANK",
      email: "bank2@rumahkita.demo",
      passwordHash: hashPassword(defaultSeedPass),
      bankId: "bank-demo-sejahtera",
      bankName: "Bank Demo Sejahtera",
    },
  ];
}

export function getServerUsers(): ServerUserRecord[] {
  if (!g.__roomakitaAuthUsers) {
    g.__roomakitaAuthUsers = getInitialSeedUsers();
  }
  return g.__roomakitaAuthUsers;
}

export function authenticateServerUser(
  identifier: string,
  password: string
): { ok: true; user: Omit<ServerUserRecord, "passwordHash"> } | { ok: false; error: string } {
  const cleanId = identifier.trim().toLowerCase();
  if (!cleanId) return { ok: false, error: "Email atau Username wajib diisi." };
  if (!password || password.length < 6) {
    return { ok: false, error: "Kata sandi minimal 6 karakter." };
  }

  const users = getServerUsers();
  const matched = users.find(
    (u) => u.email.toLowerCase() === cleanId || u.salokaId.toLowerCase() === cleanId
  );

  if (!matched || !verifyPassword(password, matched.passwordHash)) {
    return { ok: false, error: "Email/username atau kata sandi tidak valid." };
  }

  const { passwordHash: _omit, ...safeUser } = matched;
  return { ok: true, user: safeUser };
}

export function registerServerUser(input: {
  fullName: string;
  email: string;
  salokaId: string;
  password: string;
  role: "USER" | "DEVELOPER";
  developerCompany?: string;
}): { ok: true; user: Omit<ServerUserRecord, "passwordHash"> } | { ok: false; error: string } {
  const users = getServerUsers();
  const email = input.email.trim().toLowerCase();
  const salokaId = input.salokaId.trim().toLowerCase();

  if (!input.fullName.trim() || !email || !salokaId) {
    return { ok: false, error: "Nama lengkap, email, dan username wajib diisi." };
  }
  if (!input.password || input.password.length < 6) {
    return { ok: false, error: "Kata sandi minimal 6 karakter." };
  }
  if (input.role !== "USER" && input.role !== "DEVELOPER") {
    return { ok: false, error: "Peran pendaftaran tidak diizinkan." };
  }

  const exists = users.find(
    (u) => u.email.toLowerCase() === email || u.salokaId.toLowerCase() === salokaId
  );
  if (exists) {
    return { ok: false, error: "Email atau Username sudah terdaftar." };
  }

  const record: ServerUserRecord = {
    salokaId,
    fullName: input.fullName.trim(),
    role: input.role,
    email,
    passwordHash: hashPassword(input.password),
    developerCompany: input.role === "DEVELOPER" ? input.developerCompany?.trim() || input.fullName.trim() : undefined,
  };
  users.push(record);
  const { passwordHash: _omit, ...safeUser } = record;
  return { ok: true, user: safeUser };
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireApiSession(
  allowedRoles?: UserRole[]
): Promise<{ session: SessionPayload } | { error: NextResponse }> {
  const session = await getServerSession();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Autentikasi diperlukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return {
      error: NextResponse.json(
        { error: "Akses ditolak: Anda tidak memiliki izin untuk resource ini." },
        { status: 403 }
      ),
    };
  }
  return { session };
}
