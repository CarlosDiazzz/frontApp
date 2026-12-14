import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "./lib/session-cookie";

/** Comprobación rápida: solo mira si existe la cookie. La API valida el token. */
export function proxy(request: NextRequest) {
  // Las Server Actions no se redirigen aquí: apiFetch ya trata la falta de sesión
  // y una redirección del POST rompería la respuesta que espera el cliente.
  if (request.headers.has("next-action")) return NextResponse.next();

  const hasSession = request.cookies.has(SESSION_COOKIE);
  const isLogin = request.nextUrl.pathname === "/login";

  if (!hasSession && !isLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (hasSession && isLogin) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*"],
};
