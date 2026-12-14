import { ROLES, STATUSES, type Role, type Status } from "./types";

export type UsersQuery = {
  page: number;
  search: string;
  role?: Role;
  status?: Status;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

/** La URL la puede escribir cualquiera: los valores inválidos se ignoran. */
export function parseUsersQuery(params: RawParams): UsersQuery {
  const page = Number(first(params.page));
  return {
    page: Number.isInteger(page) && page > 0 && page <= 1_000_000 ? page : 1,
    search: (first(params.search) ?? "").trim().slice(0, 100),
    role: ROLES.find((role) => role === first(params.role)),
    status: STATUSES.find((status) => status === first(params.status)),
  };
}

export function toQueryString({ page, search, role, status }: UsersQuery) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role) params.set("role", role);
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return params.size ? `?${params}` : "";
}
