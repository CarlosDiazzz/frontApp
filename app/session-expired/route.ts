import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { apiFetch, ApiError } from "@/lib/api";
import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Un Server Component no puede borrar cookies, así que apiFetch redirige aquí
 * cuando la API rechaza el token. Sin esto, /login y /dashboard harían un bucle.
 */
export async function GET(request: NextRequest) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      await apiFetch("/users?limit=1", { token });
      // El token sigue siendo válido: un enlace a esta ruta no debe cerrar la sesión.
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
    }
  }

  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
