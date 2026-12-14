"use client";

import { primaryButton } from "@/lib/ui";

export default function DashboardError({
  retry,
}: {
  error: Error;
  retry: () => void;
}) {
  return (
    <div role="alert" className="space-y-4 py-10 text-center">
      <p>No se pudieron cargar los datos. Comprueba que la API esté en marcha.</p>
      <button className={primaryButton} onClick={() => retry()}>
        Reintentar
      </button>
    </div>
  );
}
