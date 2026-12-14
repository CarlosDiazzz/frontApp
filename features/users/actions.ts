"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { apiFetchInAction, ApiError } from "@/lib/api";
import { mapApiErrors, type ApiErrors } from "./api-errors";
import { selectedPicture, text, validateUserForm } from "./validation";

export type SaveUserState = ApiErrors & {
  /** Foto ya subida cuando luego falló el guardado: no hay que volver a subirla. */
  pictureUrl?: string;
};

async function uploadPicture(file: File) {
  const body = new FormData();
  body.set("file", file);
  const { url } = await apiFetchInAction<{ url: string }>("/users/upload", {
    method: "POST",
    body,
  });
  return url;
}

export async function saveUser(
  id: string | null,
  _state: SaveUserState,
  formData: FormData,
): Promise<SaveUserState> {
  const errors = validateUserForm(formData, { isEdit: id !== null });
  if (Object.keys(errors).length) return { errors };

  let pictureUrl = text(formData, "profilePictureUrl") || undefined;
  const picture = selectedPicture(formData);
  if (picture) {
    try {
      pictureUrl = await uploadPicture(picture);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      return { errors: { profilePicture: error.message } };
    }
  }

  const password = String(formData.get("password") ?? "");
  const body = {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    email: text(formData, "email"),
    phoneNumber: text(formData, "phoneNumber"),
    role: text(formData, "role"),
    status: text(formData, "status"),
    address: {
      street: text(formData, "address.street"),
      number: text(formData, "address.number"),
      city: text(formData, "address.city"),
      postalCode: text(formData, "address.postalCode"),
    },
    profilePictureUrl: pictureUrl,
    password: password || undefined,
  };

  try {
    await apiFetchInAction(id ? `/users/${encodeURIComponent(id)}` : "/users", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return { ...mapApiErrors(error), pictureUrl };
  }

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard");
}

export async function deleteUser(id: string): Promise<{ error?: string }> {
  try {
    await apiFetchInAction(`/users/${encodeURIComponent(id)}`, { method: "DELETE" });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    // 404: alguien ya lo borró; basta con refrescar la lista.
    if (error.status !== 404) return { error: error.message };
  }
  revalidatePath("/dashboard", "layout");
  return {};
}
