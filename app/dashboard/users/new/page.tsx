import { UserForm } from "@/features/users/components/UserForm";

export default function NewUserPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-semibold">Nuevo usuario</h1>
      <UserForm />
    </div>
  );
}
