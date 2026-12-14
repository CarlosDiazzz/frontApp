import type { Address } from "./types";

/** Forma común de los componentes de Places (New) y de Geocoding. */
export type AddressPart = { types: string[]; text: string };

// En orden de preferencia: no todos los países (ni zonas) usan "locality".
const CITY_TYPES = [
  "locality",
  "postal_town",
  "administrative_area_level_2",
  "sublocality_level_1",
  "administrative_area_level_1",
];

/** Lo que Google no informe queda vacío para que se complete a mano. */
export function addressFromParts(parts: AddressPart[]): Address {
  const find = (type: string) =>
    parts.find((part) => part.types.includes(type))?.text ?? "";

  return {
    street: find("route").slice(0, 150),
    number: find("street_number").slice(0, 20),
    city: (CITY_TYPES.map(find).find(Boolean) ?? "").slice(0, 100),
    postalCode: find("postal_code").slice(0, 12),
  };
}
