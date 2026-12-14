"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { primaryButton, secondaryButton } from "@/lib/ui";
import { saveUser, type SaveUserState } from "../actions";
import { ROLES, STATUSES, type User } from "../types";
import { validateUserForm, type FieldErrors } from "../validation";
import { AddressFields } from "./AddressFields";
import { SelectField, TextField } from "./Field";
import { PictureField } from "./PictureField";

/** Sin `user` crea; con `user` edita. */
export function UserForm({ user }: { user?: User }) {
  // La key reinicia el formulario en cada visita nueva (Next conserva el estado).
  const { bfcacheId } = useRouter();
  return <UserFormFields key={`${user?.id}-${bfcacheId}`} user={user} />;
}

function UserFormFields({ user }: { user?: User }) {
  const [state, formAction, pending] = useActionState<SaveUserState, FormData>(
    saveUser.bind(null, user?.id ?? null),
    { errors: {} },
  );
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const errors = clientErrors ?? state.errors;

  // Se envía desde onSubmit (y no con `action`) para que React no vacíe los
  // campos cuando la API devuelve errores.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const found = validateUserForm(formData, { isEdit: Boolean(user) });
    if (Object.keys(found).length) return setClientErrors(found);
    setClientErrors(null);
    startTransition(() => formAction(formData));
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-gray-200 bg-white p-6"
    >
      {!clientErrors && state.formError && (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          {state.formError}
        </p>
      )}
      <p className="text-sm text-gray-500">
        Los campos marcados con <span className="text-red-600">*</span> son
        obligatorios.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="First Name"
          name="firstName"
          required
          defaultValue={user?.firstName}
          error={errors.firstName}
        />
        <TextField
          label="Last Name"
          name="lastName"
          required
          defaultValue={user?.lastName}
          error={errors.lastName}
        />
        <TextField
          label="Email"
          type="email"
          name="email"
          required
          autoComplete="off"
          defaultValue={user?.email}
          error={errors.email}
        />
        <TextField
          label="Phone Number"
          type="tel"
          name="phoneNumber"
          required
          defaultValue={user?.phoneNumber}
          error={errors.phoneNumber}
        />
        <TextField
          label="Password"
          type="password"
          name="password"
          required={!user}
          autoComplete="new-password"
          hint={user ? "Déjala vacía para conservar la actual." : undefined}
          error={errors.password}
        />
        <div className="grid grid-cols-2 gap-4">
          <SelectField
            label="Role"
            name="role"
            required
            options={ROLES}
            defaultValue={user?.role ?? "User"}
            error={errors.role}
          />
          <SelectField
            label="Status"
            name="status"
            required
            options={STATUSES}
            defaultValue={user?.status ?? "Active"}
            error={errors.status}
          />
        </div>
      </div>
      <AddressFields address={user?.address} errors={errors} />
      <PictureField
        url={state.pictureUrl ?? user?.profilePictureUrl ?? ""}
        uploaded={Boolean(state.pictureUrl)}
        error={errors.profilePicture}
      />
      <div className="flex justify-end gap-2">
        <Link href="/dashboard" className={secondaryButton}>
          Cancelar
        </Link>
        <button className={primaryButton} disabled={pending}>
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
