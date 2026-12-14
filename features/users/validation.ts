import { ROLES, STATUSES } from "./types";

/** Nombres iguales a los de los inputs y a las rutas que usa la API en sus errores. */
export const FIELDS = [
  "firstName",
  "lastName",
  "email",
  "phoneNumber",
  "password",
  "role",
  "status",
  "address.street",
  "address.number",
  "address.city",
  "address.postalCode",
  "profilePicture",
] as const;

export type Field = (typeof FIELDS)[number];
export type FieldErrors = Partial<Record<Field, string>>;

export const MAX_PICTURE_BYTES = 2 * 1024 * 1024;
export const PICTURE_TYPES = ["image/jpeg", "image/png"];

export const text = (formData: FormData, name: string) =>
  String(formData.get(name) ?? "").trim();

export function selectedPicture(formData: FormData): File | undefined {
  const file = formData.get("profilePicture");
  return file instanceof File && file.size > 0 ? file : undefined;
}

/** Mismas reglas que los DTO de la API. Se usa en el cliente y en la Server Action. */
export function validateUserForm(
  formData: FormData,
  { isEdit }: { isEdit: boolean },
): FieldErrors {
  const errors: FieldErrors = {};

  const required = (name: Field, max: number) => {
    const value = text(formData, name);
    if (!value) errors[name] = "Este campo es obligatorio";
    else if (value.length > max) errors[name] = `Máximo ${max} caracteres`;
    return value;
  };
  const format = (name: Field, max: number, pattern: RegExp, hint: string) => {
    const value = required(name, max);
    if (!errors[name] && !pattern.test(value)) errors[name] = hint;
  };

  required("firstName", 100);
  required("lastName", 100);
  format("email", 254, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email no válido");
  format(
    "phoneNumber",
    20,
    /^\+?[0-9 ()-]{7,20}$/,
    "De 7 a 20 caracteres: dígitos, espacios, ( ) - y + al inicio",
  );
  required("address.street", 150);
  required("address.number", 20);
  required("address.city", 100);
  format(
    "address.postalCode",
    12,
    /^[A-Za-z0-9][A-Za-z0-9 -]{2,11}$/,
    "De 3 a 12 letras, dígitos, espacios o guiones",
  );

  if (!ROLES.some((role) => role === formData.get("role"))) {
    errors.role = "Selecciona un rol";
  }
  if (!STATUSES.some((status) => status === formData.get("status"))) {
    errors.status = "Selecciona un estado";
  }

  // La contraseña no se recorta: los espacios forman parte de ella.
  const password = String(formData.get("password") ?? "");
  if (!isEdit || password) {
    if (password.length < 8) errors.password = "Mínimo 8 caracteres";
    else if (new TextEncoder().encode(password).length > 72) {
      errors.password = "Máximo 72 bytes";
    }
  }

  const picture = selectedPicture(formData);
  if (picture && !PICTURE_TYPES.includes(picture.type)) {
    errors.profilePicture = "Solo se aceptan imágenes JPG o PNG";
  } else if (picture && picture.size > MAX_PICTURE_BYTES) {
    errors.profilePicture = "La imagen no puede pesar más de 2 MB";
  }

  return errors;
}
