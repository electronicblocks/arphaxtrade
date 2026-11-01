import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
const COOKIE = "arphax_session";
const TTL = 60 * 60 * 8;
function sign(payload: string) { const key = process.env.SESSION_SECRET; if (!key || key.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters"); return createHmac("sha256", key).update(payload).digest("base64url"); }
export function createSession(email: string) { const payload = Buffer.from(JSON.stringify({email, exp: Math.floor(Date.now()/1000)+TTL})).toString("base64url"); return payload + "." + sign(payload); }
export async function hasSession() { try { const token = (await cookies()).get(COOKIE)?.value; if (!token) return false; const parts = token.split("."); if (parts.length !== 2) return false; const expected = Buffer.from(sign(parts[0])); const actual = Buffer.from(parts[1]); if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false; const data = JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8")); return data.email === (process.env.TEST_USER_EMAIL || "").toLowerCase() && Number(data.exp) > Math.floor(Date.now()/1000); } catch { return false; } }
export const sessionCookieName = COOKIE;
export const sessionTtlSeconds = TTL;
