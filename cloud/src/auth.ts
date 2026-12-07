import type { Env } from "../cloudflare.config.ts";

const COOKIE_NAME = "daxi_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days
const textEncoder = new TextEncoder();

export async function timingSafeEqualStr(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", textEncoder.encode(a)),
    crypto.subtle.digest("SHA-256", textEncoder.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(hashA, hashB);
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    textEncoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, textEncoder.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function createSessionCookie(secret: string, isHttps: boolean): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const nonce = Array.from(nonceBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const payload = `${exp}.${nonce}`;
  const sig = await hmacSha256Hex(secret, payload);
  const value = `${payload}.${sig}`;
  const attrs = [
    `${COOKIE_NAME}=${value}`,
    "HttpOnly",
    "SameSite=Lax",
    "Path=/",
    `Max-Age=${SESSION_TTL_SEC}`,
  ];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

export function clearSessionCookie(isHttps: boolean): string {
  const attrs = [`${COOKIE_NAME}=`, "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=0"];
  if (isHttps) attrs.push("Secure");
  return attrs.join("; ");
}

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get("Cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return part.slice(idx + 1).trim();
  }
  return null;
}

export async function verifySession(request: Request, secret: string): Promise<boolean> {
  const raw = getCookie(request, COOKIE_NAME);
  if (!raw || !secret) return false;
  const parts = raw.split(".");
  if (parts.length !== 3) return false;
  const [expStr, nonce, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  if (!nonce || !sig) return false;
  const expectedSig = await hmacSha256Hex(secret, `${expStr}.${nonce}`);
  return timingSafeEqualStr(sig, expectedSig);
}

export async function verifyBearerToken(request: Request, expectedToken: string): Promise<boolean> {
  if (!expectedToken) return false;
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const token = auth.slice(7).trim();
  if (!token) return false;
  return timingSafeEqualStr(token, expectedToken);
}

export async function isAuthenticated(request: Request, env: Env): Promise<{ ok: boolean; via: "bearer" | "cookie" | "none" }> {
  if (await verifyBearerToken(request, env.AI_API_TOKEN)) {
    return { ok: true, via: "bearer" };
  }
  if (await verifySession(request, env.SESSION_SECRET)) {
    return { ok: true, via: "cookie" };
  }
  return { ok: false, via: "none" };
}
