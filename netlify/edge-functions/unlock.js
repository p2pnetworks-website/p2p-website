// Checks the course-downloads password and sets the unlock cookie.
import { COOKIE, DAYS, makeToken, passwordOk } from "../lib/dl-auth.js";

export default async (request, context) => {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const form = await request.formData();
  const url = new URL(request.url);
  let next = String(form.get("next") || "/dl/");
  if (!next.startsWith("/dl/") || next.includes("..")) next = "/dl/";
  if (!passwordOk(form.get("password"))) {
    const back = new URL("/downloads.html", url);
    back.searchParams.set("error", "1");
    back.searchParams.set("next", next);
    return Response.redirect(back, 303);
  }
  context.cookies.set({
    name: COOKIE, value: await makeToken(), path: "/", httpOnly: true, secure: true, sameSite: "Lax",
    maxAge: DAYS * 86400,
  });
  return new Response(null, { status: 303, headers: { Location: new URL(next, url).toString() } });
};

export const config = { path: "/api/unlock" };
