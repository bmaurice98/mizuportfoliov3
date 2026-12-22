import { NextResponse, type NextRequest } from "next/server";

// Enra's placeholder page lives at /enra. Route matching in next.config
// redirects is case-insensitive, so it can't tell /Enra from /enra; the proxy
// sees the exact path and sends every other capitalization to /enra.
// Temporary (307) so nothing is cached once Enra moves to its own domain.
export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/enra") return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/enra";
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: "/:slug([eE][nN][rR][aA])",
};
