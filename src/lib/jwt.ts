import { SignJWT, jwtVerify } from "jose";
import { SESSION_ABSOLUTE_SECONDS } from "./session-config";

export const SESSION_COOKIE = "lq_session";
export const SESSION_MAX_AGE_SECONDS = SESSION_ABSOLUTE_SECONDS;

export interface SessionPayload {
  userId: string;
  username: string;
  role: "admin" | "user";
  /** Server-side session id (jti). */
  sid: string;
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set and at least 32 characters long.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ username: payload.username, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.userId)
    .setJti(payload.sid)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
    if (!payload.sub || typeof payload.sub !== "string") return null;
    if (!payload.jti || typeof payload.jti !== "string") return null;
    const role = payload.role === "admin" ? "admin" : "user";
    const username = typeof payload.username === "string" ? payload.username : "";
    return { userId: payload.sub, username, role, sid: payload.jti };
  } catch {
    return null;
  }
}
