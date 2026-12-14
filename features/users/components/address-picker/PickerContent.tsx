"use client";

import {
  APILoadingStatus,
  useApiLoadingStatus,
  useMapsLibrary,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import { useRef, useState } from "react";
import { addressFromParts } from "../../address-from-google";
import type { Address } from "../../types";
import { LocationMap } from "./LocationMap";
import { PlaceSearch } from "./PlaceSearch";

const MANUAL = "Puedes escribir la dirección a mano.";

export function PickerContent({
  onPick,
}: {
  onPick: (address: Address) => void;
}) {
  const geocoding = useMapsLibrary("geocoding");
  const status = useApiLoadingStatus();
  const [position, setPosition] = useState<google.maps.LatLngLiteral | null>(
    null,
  );
  const [message, setMessage] = useState<string>();
  // Solo cuenta la última elección si varias respuestas llegan desordenadas.
  const latest = useRef(0);

  if (
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <p role="alert" className="text-sm text-amber-700">
        No se pudo cargar Google Maps (revisa la API key). {MANUAL}
      </p>
    );
  }

  const apply = (address: Address) => {
    onPick(address);
    const missing = Object.values(address).some((value) => !value);
    setMessage(
      missing
        ? "Google no tiene todos los datos de este lugar: completa los campos vacíos."
        : undefined,
    );
  };

  const selectPlace = async (place: google.maps.places.Place) => {
    const request = ++latest.current;
    try {
      await place.fetchFields({ fields: ["addressComponents", "location"] });
      if (request !== latest.current) return;
      if (place.location) setPosition(place.location.toJSON());
      apply(
        addressFromParts(
          (place.addressComponents ?? []).map((part) => ({
            types: part.types,
            text: part.longText ?? "",
          })),
        ),
      );
    } catch {
      if (request === latest.current) {
        setMessage(`No se pudieron obtener los datos del lugar. ${MANUAL}`);
      }
    }
  };

  const clickMap = async (event: MapMouseEvent) => {
    const { latLng, placeId } = event.detail;
    if (!geocoding || !latLng) return;
    event.stop(); // sin la ventana emergente de Google sobre los comercios

    const request = ++latest.current;
    setPosition(latLng);
    setMessage("Buscando la dirección…");
    try {
      const { results } = await new geocoding.Geocoder().geocode(
        placeId ? { placeId } : { location: latLng },
      );
      if (request !== latest.current) return;

      const addresses = results.map((result) =>
        addressFromParts(
          result.address_components.map((part) => ({
            types: part.types,
            text: part.long_name,
          })),
        ),
      );
      // El primer resultado puede ser un código plus sin calle.
      const best = addresses.find((a) => a.street) ?? addresses[0];
      if (!best) return setMessage(`No hay una dirección ahí. ${MANUAL}`);
      apply({
        ...best,
        postalCode:
          best.postalCode ||
          (addresses.find((a) => a.postalCode)?.postalCode ?? ""),
      });
    } catch {
      if (request === latest.current) {
        setMessage(
          `No se pudo consultar la dirección (¿está activa la Geocoding API?). ${MANUAL}`,
        );
      }
    }
  };

  return (
    <div className="space-y-3">
      <PlaceSearch
        onSelect={selectPlace}
        onError={() =>
          setMessage(
            `La búsqueda no está disponible (¿está activa Places API (New)?). ${MANUAL}`,
          )
        }
      />
      <LocationMap position={position} onClick={clickMap} />
      <p className="text-xs text-gray-500">
        También puedes hacer clic en el mapa.
      </p>
      {message && (
        <p role="status" className="text-sm text-amber-700">
          {message}
        </p>
      )}
    </div>
  );
}
