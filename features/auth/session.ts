import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session-cookie";

function claimsOf(token: string) {
  return JSON.parse(
    Buffer.from(token.split(".")[1], "base64url").toString(),
  ) as { sub?: string; exp?: number };
}

/** La cookie caduca a la vez que el token (claim `exp` del JWT). */
function expirationOf(token: string): Date | undefined {
  const { exp } = claimsOf(token);
  return exp ? new Date(exp * 1000) : undefined;
}

/** Id del usuario conectado (claim `sub`). La API es quien verifica la firma. */
export async function getSessionUserId(): Promise<string | undefined> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? claimsOf(token).sub : undefined;
}

export async function createSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expirationOf(token),
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}
