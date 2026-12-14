"use server";

import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import { createSession, destroySession } from "./session";

export type LoginState = { error?: string; email?: string };

const INVALID = "Credenciales inválidas";

export async function login(
  _state: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  let token: string;
  try {
    ({ access_token: token } = await apiFetch<{ access_token: string }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
        token: null,
      },
    ));
    // El panel es solo para administradores: se comprueba antes de crear la sesión.
    await apiFetch("/users?limit=1", { token });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.status === 400 || error.status === 401) {
      return { error: INVALID, email };
    }
    if (error.status === 403) {
      return { error: "Tu cuenta no tiene permisos de administrador", email };
    }
    return { error: "No se pudo iniciar sesión. Intenta de nuevo.", email };
  }

  await createSession(token);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
