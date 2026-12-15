// Protects everything under /dl/: only browsers holding a valid unlock cookie get the files.
import { COOKIE, validToken } from "../lib/dl-auth.js";

export default async (request, context) => {
  const ok = await validToken(context.cookies.get(COOKIE));
  if (!ok) {
    const url = new URL(request.url);
    const back = new URL("/downloads.html", url);
    back.searchParams.set("next", url.pathname);
    return Response.redirect(back, 302);
  }
  const res = await context.next();
  const out = new Response(res.body, res);
  out.headers.set("X-Robots-Tag", "noindex, nofollow");
  out.headers.set("Cache-Control", "private, no-store");
  return out;
};

export const config = { path: ["/dl", "/dl/*"] };
