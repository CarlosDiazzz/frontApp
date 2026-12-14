"use client";

import { useState } from "react";
import type { Address } from "../types";
import type { Field, FieldErrors } from "../validation";
import { TextField } from "./Field";

type AddressFieldsProps = { address?: Address; errors: FieldErrors };

const INPUTS: { key: keyof Address; label: string }[] = [
  { key: "street", label: "Street" },
  { key: "number", label: "Number" },
  { key: "city", label: "City" },
  { key: "postalCode", label: "Postal Code" },
];

const EMPTY: Address = { street: "", number: "", city: "", postalCode: "" };

export function AddressFields({ address, errors }: AddressFieldsProps) {
  // Controlados para que el mapa y el buscador puedan rellenarlos.
  const [values, setValues] = useState<Address>(address ?? EMPTY);

  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 font-semibold">Dirección</legend>
    
      <div className="grid gap-4 sm:grid-cols-2">
        {INPUTS.map(({ key, label }) => (
          <TextField
            key={key}
            label={label}
            name={`address.${key}`}
            required
            value={values[key]}
            onChange={(event) =>
              setValues({ ...values, [key]: event.target.value })
            }
            error={errors[`address.${key}` as Field]}
          />
        ))}
      </div>
    </fieldset>
  );
}
