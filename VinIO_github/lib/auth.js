// Cancello visivo lato browser: confronta lo SHA-256 della password con un hash noto.
// NB: non è vera sicurezza, wines.json resta pubblico.
const DEFAULT_HASH = "0b554f649058f8999d8070c19fb4533b51ba7f47e7866d96721356847500524a"; // "decanter"
const PASSWORD_HASH = (process.env.NEXT_PUBLIC_PASSWORD_HASH || DEFAULT_HASH).trim().toLowerCase();
const STORAGE_KEY = "vinio_auth";

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function checkPassword(password) {
  try {
    const hash = await sha256((password || "").trim().toLowerCase());
    return hash === PASSWORD_HASH;
  } catch {
    return false;
  }
}

export function saveAuth() {
  try {
    localStorage.setItem(STORAGE_KEY, PASSWORD_HASH);
  } catch {}
}

export function isAuthenticated() {
  try {
    return localStorage.getItem(STORAGE_KEY) === PASSWORD_HASH;
  } catch {
    return false;
  }
}

export function clearAuth() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
