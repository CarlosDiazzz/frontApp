import Link from "next/link";
import { secondaryButton } from "@/lib/ui";
import { toQueryString, type UsersQuery } from "../search-params";

type PaginationProps = {
  query: UsersQuery;
  totalPages: number;
  total: number;
};

export function Pagination({ query, totalPages, total }: PaginationProps) {
  const pages = Math.max(totalPages, 1);

  const step = (label: string, page: number) =>
    page >= 1 && page <= pages ? (
      <Link
        href={`/dashboard${toQueryString({ ...query, page })}`}
        className={secondaryButton}
      >
        {label}
      </Link>
    ) : (
      <span aria-disabled="true" className={`${secondaryButton} opacity-50`}>
        {label}
      </span>
    );

  return (
    <nav
      aria-label="Paginación"
      className="flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-gray-600">
        Página {query.page} de {pages} · {total}{" "}
        {total === 1 ? "usuario" : "usuarios"}
      </p>
      <div className="flex gap-2">
        {step("Anterior", query.page - 1)}
        {step("Siguiente", query.page + 1)}
      </div>
    </nav>
  );
}
