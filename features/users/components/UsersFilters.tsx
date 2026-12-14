"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import { inputClass } from "@/lib/ui";
import { toQueryString, type UsersQuery } from "../search-params";
import { ROLES, STATUSES, type Role, type Status } from "../types";
import { FilterSelect } from "./FilterSelect";

const DEBOUNCE_MS = 350;

export function UsersFilters({ search, role, status }: Omit<UsersQuery, "page">) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pending, startTransition] = useTransition();

  // Al salir de la página se descarta una búsqueda a medio escribir.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Refleja en el input cambios de URL externos (botón atrás, enlaces).
  useEffect(() => {
    if (input.current && document.activeElement !== input.current) {
      input.current.value = search;
    }
  }, [search]);

  // Todo cambio de filtro vuelve a la página 1.
  const apply = (changes: Partial<UsersQuery>) => {
    clearTimeout(timer.current);
    const query = toQueryString({
      search: input.current?.value.trim() ?? "",
      role,
      status,
      ...changes,
      page: 1,
    });
    startTransition(() => router.replace(`/dashboard${query}`));
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <label className="min-w-64 flex-1 space-y-1 text-sm font-medium">
        <span className="block">Buscar</span>
        <input
          ref={input}
          type="search"
          className={inputClass}
          placeholder="Nombre, apellido o email"
          maxLength={100}
          defaultValue={search}
          onChange={() => {
            clearTimeout(timer.current);
            timer.current = setTimeout(() => apply({}), DEBOUNCE_MS);
          }}
        />
      </label>
      <FilterSelect
        label="Role"
        value={role ?? ""}
        options={ROLES}
        onChange={(value) => apply({ role: (value || undefined) as Role })}
      />
      <FilterSelect
        label="Status"
        value={status ?? ""}
        options={STATUSES}
        onChange={(value) => apply({ status: (value || undefined) as Status })}
      />
      <span role="status" className="flex size-9 items-center justify-center">
        {pending && (
          <>
            <span className="size-5 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
            <span className="sr-only">Buscando…</span>
          </>
        )}
      </span>
    </div>
  );
}
