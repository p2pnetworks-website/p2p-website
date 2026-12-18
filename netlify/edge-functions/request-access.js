// After the course-request form is sent to Netlify Forms (which notifies Jason),
// the page calls this to show the downloads password and unlock the downloads on this device.
// The password itself stays in the Netlify environment variable DOWNLOAD_PASSWORD.
import { COOKIE, DAYS, makeToken, currentPassword } from "../lib/dl-auth.js";

const REQUIRED = ["first_name", "last_name", "email", "phone", "church", "country", "message"];

export default async (request, context) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let form;
  try { form = await request.formData(); } catch (e) { return Response.json({ ok: false }, { status: 400 }); }
  if (String(form.get("_honey") || "")) return Response.json({ ok: false }, { status: 400 });
  for (const k of REQUIRED) if (!String(form.get(k) || "").trim()) return Response.json({ ok: false }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(form.get("email")).trim())) return Response.json({ ok: false }, { status: 400 });
  const password = currentPassword();
  if (!password) return Response.json({ ok: false }, { status: 503 });
  context.cookies.set({
    name: COOKIE, value: await makeToken(), path: "/", httpOnly: true, secure: true, sameSite: "Lax",
    maxAge: DAYS * 86400,
  });
  return Response.json({ ok: true, password }, { headers: { "Cache-Control": "no-store" } });
};

export const config = { path: "/api/request-access" };
