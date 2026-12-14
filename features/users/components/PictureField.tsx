"use client";

import { useEffect, useRef } from "react";
import { PICTURE_TYPES } from "../validation";
import { TextField } from "./Field";

type PictureFieldProps = {
  /** URL guardada, o la recién subida si el guardado falló. */
  url: string;
  uploaded: boolean;
  error?: string;
};

export function PictureField({ url, uploaded, error }: PictureFieldProps) {
  const container = useRef<HTMLDivElement>(null);

  // Si la foto ya se subió, se vacía el input para no subirla otra vez.
  useEffect(() => {
    const input = container.current?.querySelector("input[type=file]");
    if (uploaded && input instanceof HTMLInputElement) input.value = "";
  }, [uploaded, url]);

  return (
    <div ref={container} className="flex items-start gap-4">
      {url && (
        // La sirve la API; no se optimiza con next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt="Foto de perfil actual"
          className="size-16 rounded-full border border-gray-200 object-cover"
        />
      )}
      <input type="hidden" name="profilePictureUrl" value={url} />
      <TextField
        label="Profile Picture"
        type="file"
        name="profilePicture"
        accept={PICTURE_TYPES.join(",")}
        hint={
          uploaded
            ? "Foto subida; se asociará al guardar."
            : "JPG o PNG, máximo 2 MB."
        }
        error={error}
      />
    </div>
  );
}
