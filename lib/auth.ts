import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { sql } from "@/lib/db";
import type { AdminUser, SessionPayload } from "@/lib/types";

const COOKIE_NAME = "wdtw_session";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or too short (need at least 32 chars). Generate with `openssl rand -hex 32`.",
    );
  }
  return new TextEncoder().encode(secret);
}

async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${COOKIE_MAX_AGE_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
    });
    if (typeof payload.sub !== "string" || typeof payload.email !== "string") {
      return null;
    }
    return { sub: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

/**
 * Read the current session from the request cookies. Returns null if the
 * cookie is missing, invalid, or expired.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  return verifySession(store.get(COOKIE_NAME)?.value);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function signIn(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const normalized = email.trim().toLowerCase();
  const rows = await sql<
    { id: string; email: string; password_hash: string }[]
  >`select id, email, password_hash from admins where email = ${normalized} limit 1`;
  const admin = rows[0];
  if (!admin) {
    return { ok: false, error: "Invalid email or password." };
  }
  const matches = await bcrypt.compare(password, admin.password_hash);
  if (!matches) {
    return { ok: false, error: "Invalid email or password." };
  }
  const token = await signSession({ sub: admin.id, email: admin.email });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
  return { ok: true };
}

export async function signOut() {
  const store = await cookies();
  store.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

/**
 * Convenience: fetch the AdminUser row for the current session, or null.
 */
export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const session = await getSession();
  if (!session) return null;
  const rows = await sql<AdminUser[]>`
    select id, email, created_at from admins where id = ${session.sub} limit 1
  `;
  return rows[0] ?? null;
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;
