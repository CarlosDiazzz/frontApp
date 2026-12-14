import "server-only";
import { notFound } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api";
import type { UsersQuery } from "./search-params";
import type { PaginatedUsers, User } from "./types";

export const PAGE_SIZE = 10;

export function getUsers({ page, search, role, status }: UsersQuery) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(PAGE_SIZE),
  });
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  return apiFetch<PaginatedUsers>(`/users?${params}`);
}

export async function getUser(id: string) {
  try {
    return await apiFetch<User>(`/users/${encodeURIComponent(id)}`);
  } catch (error) {
    // 400 = el id no es un UUID; para quien navega es lo mismo que no existir.
    if (error instanceof ApiError && [400, 404].includes(error.status)) {
      notFound();
    }
    throw error;
  }
}
