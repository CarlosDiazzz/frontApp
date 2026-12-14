import { redirect } from "next/navigation";

export default function Home() {
  redirect("/dashboard"); // sin sesión, proxy.ts ya habrá redirigido a /login
}
