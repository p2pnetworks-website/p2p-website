// Shared helpers for the course-downloads password (edge functions).
// The password lives only in the Netlify environment variable DOWNLOAD_PASSWORD.
// Unlocking sets a signed cookie for 30 days; changing the password (and redeploying)
// signs everyone out, because the signature is keyed to the password.
export const COOKIE = "p2p_dl";
export const DAYS = 30;
const enc = new TextEncoder();

function secret() {
  return Netlify.env.get("DOWNLOAD_PASSWORD") || "";
}
async function key() {
  return crypto.subtle.importKey("raw", enc.encode("p2p-dl:" + secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
function hex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export async function makeToken() {
  const exp = Date.now() + DAYS * 864e5;
  const sig = hex(await crypto.subtle.sign("HMAC", await key(), enc.encode(String(exp))));
  return exp + "." + sig;
}
export async function validToken(tok) {
  if (!secret() || !tok) return false;
  const [exp, sig] = tok.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const want = hex(await crypto.subtle.sign("HMAC", await key(), enc.encode(exp)));
  return same(sig, want);
}
export function passwordOk(given) {
  const s = secret();
  return !!s && same(String(given || "").trim(), s);
}
export function currentPassword() {
  return secret();
}
