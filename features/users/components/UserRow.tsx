import Link from "next/link";
import type { User } from "../types";
import { DeleteUserButton } from "./DeleteUserButton";

type UserRowProps = { user: User; isCurrentUser: boolean };

export function UserRow({ user, isCurrentUser }: UserRowProps) {
  const name = `${user.firstName} ${user.lastName}`;
  return (
    <tr className="border-t border-gray-200">
      <td className="px-4 py-3 font-medium">{name}</td>
      <td className="px-4 py-3">{user.email}</td>
      <td className="px-4 py-3">{user.phoneNumber}</td>
      <td className="px-4 py-3">{user.role}</td>
      <td className="px-4 py-3">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            user.status === "Active"
              ? "bg-green-100 text-green-800"
              : "bg-gray-200 text-gray-700"
          }`}
        >
          {user.status}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex gap-3">
          <Link
            href={`/dashboard/users/${user.id}/edit`}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            Edit
          </Link>
          {isCurrentUser ? (
            <span
              className="text-sm text-gray-400"
              title="No puedes eliminar tu propia cuenta"
            >
              Tu cuenta
            </span>
          ) : (
            <DeleteUserButton id={user.id} name={name} />
          )}
        </div>
      </td>
    </tr>
  );
}
