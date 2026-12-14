import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/features/auth/session";
import { getUsers } from "@/features/users/api";
import { Pagination } from "@/features/users/components/Pagination";
import { UsersFilters } from "@/features/users/components/UsersFilters";
import { UsersTable } from "@/features/users/components/UsersTable";
import { parseUsersQuery, toQueryString } from "@/features/users/search-params";
import { primaryButton } from "@/lib/ui";

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const query = parseUsersQuery(await searchParams);
  const { data, total, totalPages } = await getUsers(query);

  // P. ej. al borrar el único usuario de la última página.
  if (totalPages > 0 && query.page > totalPages) {
    redirect(`/dashboard${toQueryString({ ...query, page: totalPages })}`);
  }

  // Después de getUsers: ahí la API ya validó el token.
  const currentUserId = await getSessionUserId();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Usuarios</h1>
        <Link href="/dashboard/users/new" className={primaryButton}>
          Nuevo usuario
        </Link>
      </div>
      <UsersFilters
        search={query.search}
        role={query.role}
        status={query.status}
      />
      <UsersTable users={data} currentUserId={currentUserId} />
      <Pagination query={query} total={total} totalPages={totalPages} />
    </div>
  );
}
