import { secondaryButton } from "@/lib/ui";
import { logout } from "../actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button className={secondaryButton}>Cerrar sesión</button>
    </form>
  );
}
