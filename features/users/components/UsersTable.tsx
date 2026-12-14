import type { User } from "../types";
import { UserRow } from "./UserRow";

const COLUMNS = [
  "Name",
  "Email",
  "Phone Number",
  "Role",
  "Status",
  "Actions",
];

type UsersTableProps = { users: User[]; currentUserId?: string };

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm whitespace-nowrap">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-4 py-3 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isCurrentUser={user.id === currentUserId}
            />
          ))}
          {users.length === 0 && (
            <tr>
              <td
                colSpan={COLUMNS.length}
                className="px-4 py-8 text-center text-gray-500"
              >
                No se encontraron usuarios
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
