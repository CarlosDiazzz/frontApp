"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { inputClass, primaryButton } from "@/lib/ui";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  // Next conserva el estado de las páginas visitadas: la key deja el formulario
  // limpio al volver a /login (p. ej. tras cerrar sesión).
  const { bfcacheId } = useRouter();
  return <LoginFields key={bfcacheId} />;
}

function LoginFields() {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Email</span>
        <input
          className={inputClass}
          type="email"
          name="email"
          autoComplete="username"
          defaultValue={state.email}
          required
        />
      </label>
      <label className="block space-y-1 text-sm font-medium">
        <span>Password</span>
        <input
          className={inputClass}
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      <button className={`${primaryButton} w-full`} disabled={pending}>
        {pending ? "Entrando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
