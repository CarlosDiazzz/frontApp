import Link from "next/link";

export default function UserNotFound() {
  return (
    <div className="space-y-3 py-10 text-center">
      <p>El usuario no existe.</p>
      <Link href="/dashboard" className="text-blue-600 hover:underline">
        Volver al listado
      </Link>
    </div>
  );
}
