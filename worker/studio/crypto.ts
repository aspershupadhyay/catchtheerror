// The studio's cryptography, all on the Web Crypto API that Workers provide. Nothing here is home-made maths: PBKDF2
// for passwords, HMAC for one-time codes (RFC 6238), SHA-256 for storing tokens, and the platform's random source.

const enc = new TextEncoder();

/** URL-safe random token: 32 bytes = 256 bits. Only its SHA-256 is ever stored. */
export function randomToken(bytes = 32) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sha256(text: string) {
  const d = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison of two equal-length strings. */
export function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ------------------------------------------------------------------------------------------------ passwords
// PBKDF2-SHA256 at 100,000 iterations (the most Workers allow), a 16-byte salt per user. The iteration count is stored
// with the hash so it can rise later without locking anyone out.
export const PBKDF2_ITERATIONS = 100_000;

export async function hashPassword(password: string, saltHex?: string, iterations = PBKDF2_ITERATIONS) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return { hash: bytesToHex(new Uint8Array(bits)), salt: bytesToHex(salt), iterations };
}

export async function checkPassword(password: string, stored: { hash: string; salt: string; iterations: number }) {
  const { hash } = await hashPassword(password, stored.salt, stored.iterations);
  return same(hash, stored.hash);
}

const COMMON = new Set(["password1234", "123456789012", "qwertyuiop12", "catchtheerror", "letmein12345", "iloveyou1234", "adminadmin12"]);

/** Length over rules: 12+ characters, not a known-bad password, not the email. */
export function passwordProblem(password: string, email = "") {
  if (typeof password !== "string" || password.length < 12) return "Use at least 12 characters.";
  if (password.length > 200) return "Use at most 200 characters.";
  const low = password.toLowerCase();
  if (COMMON.has(low) || /^(.)\1+$/.test(password)) return "That password is too easy to guess.";
  const e = email.toLowerCase();
  if (e && (low.includes(e) || (e.split("@")[0].length > 3 && low.includes(e.split("@")[0])))) return "Don't include your email in the password.";
  return null;
}

// ------------------------------------------------------------------------------------------------ one-time codes
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function newTotpSecret() {
  const b = crypto.getRandomValues(new Uint8Array(20));
  let bits = "";
  for (const x of b) bits += x.toString(2).padStart(8, "0");
  let out = "";
  for (let i = 0; i + 5 <= bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)];
  return out;
}

function base32ToBytes(s: string) {
  const clean = s.replace(/=+$/, "").toUpperCase();
  let bits = "";
  for (const c of clean) {
    const v = B32.indexOf(c);
    if (v < 0) throw new Error("bad base32");
    bits += v.toString(2).padStart(5, "0");
  }
  const out = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < out.length; i++) out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  return out;
}

export async function totpAt(secret: string, counter: number) {
  const key = await crypto.subtle.importKey("raw", base32ToBytes(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const msg = new ArrayBuffer(8);
  new DataView(msg).setBigUint64(0, BigInt(counter));
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const o = h[h.length - 1] & 0xf;
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

/**
 * Checks a 6-digit code against the current 30-second step and one either side (for clock drift). Returns the step
 * that matched, so the caller can refuse a code that was already used (no replays), or null.
 */
export async function verifyTotp(secret: string, code: string, lastUsedStep: number, now = Date.now()) {
  const c = String(code ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return null;
  const step = Math.floor(now / 30_000);
  for (const s of [step - 1, step, step + 1]) {
    if (s <= lastUsedStep) continue;
    if (same(await totpAt(secret, s), c)) return s;
  }
  return null;
}

export const otpauthUri = (secret: string, account: string, issuer = "Catch the Error Studio") =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;

/** Ten single-use recovery codes, shown once: 10 characters each, grouped for reading. */
export function recoveryCodes(n = 10) {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const limit = 256 - (256 % alphabet.length); // reject the top of the range so every character is equally likely
  return Array.from({ length: n }, () => {
    let s = "";
    while (s.length < 10) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < limit && s.length < 10) s += alphabet[x % alphabet.length];
    return `${s.slice(0, 5)}-${s.slice(5)}`;
  });
}
export const normalizeRecovery = (code: string) => String(code ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

// ------------------------------------------------------------------------------------------------ helpers
function hexToBytes(h: string) {
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(h.slice(i * 2, i * 2 + 2), 16);
  return out;
}
const bytesToHex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
