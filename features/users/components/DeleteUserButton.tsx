"use client";

import { useLayoutEffect, useRef, useState, useTransition } from "react";
import { dangerButton, secondaryButton } from "@/lib/ui";
import { deleteUser } from "../actions";

export function DeleteUserButton({ id, name }: { id: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  // Cierra el diálogo si se navega a otra página (Next conserva el DOM).
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  const open = () => {
    setError(undefined);
    dialog.current?.showModal();
  };

  const confirm = () =>
    startTransition(async () => {
      const result = await deleteUser(id);
      if (result?.error) setError(result.error);
      else dialog.current?.close();
    });

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="text-sm font-medium text-red-600 hover:underline"
      >
        Delete
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`delete-${id}`}
        className="m-auto w-full max-w-sm rounded-xl p-6 text-left whitespace-normal backdrop:bg-black/40"
      >
        <h2 id={`delete-${id}`} className="text-lg font-semibold">
          Eliminar usuario
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          ¿Seguro que quieres eliminar a <strong>{name}</strong>? Esta acción no
          se puede deshacer.
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            className={secondaryButton}
            onClick={() => dialog.current?.close()}
            disabled={pending}
          >
            Cancelar
          </button>
          <button
            type="button"
            className={dangerButton}
            onClick={confirm}
            disabled={pending}
          >
            {pending ? "Eliminando…" : "Eliminar"}
          </button>
        </div>
      </dialog>
    </>
  );
}
