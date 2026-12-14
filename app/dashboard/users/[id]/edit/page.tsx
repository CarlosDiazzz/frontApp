import { getUser } from "@/features/users/api";
import { UserForm } from "@/features/users/components/UserForm";

export default async function EditUserPage({
  params,
}: PageProps<"/dashboard/users/[id]/edit">) {
  const { id } = await params;
  const user = await getUser(id);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-semibold">Editar usuario</h1>
      <UserForm user={user} />
    </div>
  );
}
