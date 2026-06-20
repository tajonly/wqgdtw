/**
 * Edge-runtime safe slice of `lib/auth.ts`. Used by middleware.ts.
 * Only depends on `jose`, which works in the Edge runtime; bcryptjs and the
 * postgres client do NOT and must stay in the Node runtime.
 */
import { jwtVerify } from "jose";

export const AUTH_COOKIE_NAME = "wdtw_session";

export interface SessionPayload {
  sub: string;
  email: string;
}

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or too short (need at least 32 chars).",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function verifySessionEdge(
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
