"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import type { Address } from "../../types";
import { PickerContent } from "./PickerContent";

// Es una clave de navegador: acaba en el bundle. Se protege restringiéndola en Google Cloud.
const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export function AddressPicker({
  onPick,
}: {
  onPick: (address: Address) => void;
}) {
  if (!API_KEY) {
    return (
      <p className="text-sm text-gray-500">
        Mapa desactivado: falta NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.
      </p>
    );
  }
  return (
    <APIProvider apiKey={API_KEY} language="es" region="MX">
      <PickerContent onPick={onPick} />
    </APIProvider>
  );
}
