import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "./session-cookie";

const API_URL = process.env.API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
  constructor(
    readonly status: number, // 0 = no se pudo conectar
    readonly messages: string[],
  ) {
    super(messages.join(", "));
    this.name = "ApiError";
  }
}

type ApiFetchOptions = RequestInit & {
  /**
   * Sin definir: usa el token de la cookie y, si la API lo rechaza, cierra la sesión.
   * Con valor (o null para no autenticar): los errores se lanzan como ApiError.
   */
  token?: string | null;
};

export async function apiFetch<T>(
  path: string,
  { token, headers, ...init }: ApiFetchOptions = {},
): Promise<T> {
  const usesCookie = token === undefined;
  const bearer = usesCookie
    ? (await cookies()).get(SESSION_COOKIE)?.value
    : token;

  const requestHeaders = new Headers(headers);
  if (bearer) requestHeaders.set("Authorization", `Bearer ${bearer}`);
  // Con FormData, fetch pone el Content-Type (con su boundary) por sí solo.
  if (typeof init.body === "string") {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: requestHeaders,
      cache: "no-store",
    });
  } catch (error) {
    // Las señales internas de Next (p. ej. al prerenderizar) deben propagarse.
    if (!(error instanceof TypeError)) throw error;
    throw new ApiError(0, ["No se pudo conectar con la API"]);
  }

  if (usesCookie && (response.status === 401 || response.status === 403)) {
    redirect("/session-expired");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const message: unknown = body?.message ?? response.statusText;
    throw new ApiError(
      response.status,
      Array.isArray(message) ? message.map(String) : [String(message)],
    );
  }

  return (response.status === 204 ? undefined : await response.json()) as T;
}

/**
 * Para Server Actions. Ellas sí pueden borrar cookies, así que ante un token
 * rechazado cierran la sesión y van directo a /login, sin pasar por el route handler.
 */
export async function apiFetchInAction<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const store = await cookies();
  try {
    return await apiFetch<T>(path, {
      ...init,
      token: store.get(SESSION_COOKIE)?.value ?? null,
    });
  } catch (error) {
    if (error instanceof ApiError && [401, 403].includes(error.status)) {
      store.delete(SESSION_COOKIE);
      redirect("/login");
    }
    throw error;
  }
}
