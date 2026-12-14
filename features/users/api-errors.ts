import type { ApiError } from "@/lib/api";
import { FIELDS, type Field, type FieldErrors } from "./validation";

export type ApiErrors = { errors: FieldErrors; formError?: string };

/**
 * La API responde con mensajes como "email must be an email" o
 * "address.city should not be empty": el campo es la primera palabra.
 */
export function mapApiErrors({ status, messages }: ApiError): ApiErrors {
  if (status === 409) return { errors: { email: messages[0] } };
  if (status === 404) return { errors: {}, formError: "El usuario ya no existe" };

  const errors: FieldErrors = {};
  const rest: string[] = [];
  for (const message of messages) {
    const field = FIELDS.find((name) => message.startsWith(`${name} `)) as
      | Field
      | undefined;
    if (!field) rest.push(message);
    else errors[field] = errors[field] ? `${errors[field]}. ${message}` : message;
  }
  return { errors, formError: rest.join(". ") || undefined };
}
