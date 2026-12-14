import { useId, type ComponentProps, type ReactNode } from "react";
import { inputClass } from "@/lib/ui";

type FieldProps = {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
};

function FieldShell({
  id,
  label,
  error,
  hint,
  required,
  children,
}: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {/* Solo visual: los lectores de pantalla ya anuncian `required` en el control. */}
        {required && (
          <span aria-hidden="true" className="text-red-600">
            {" *"}
          </span>
        )}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

const errorProps = (id: string, error?: string) => ({
  "aria-invalid": Boolean(error),
  "aria-describedby": error ? `${id}-error` : undefined,
});

export function TextField({
  label,
  error,
  hint,
  required,
  ...props
}: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint}
      required={required}
    >
      <input
        id={id}
        required={required}
        className={inputClass}
        {...errorProps(id, error)}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  error,
  options,
  required,
  ...props
}: FieldProps & ComponentProps<"select"> & { options: readonly string[] }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} error={error} required={required}>
      <select
        id={id}
        required={required}
        className={inputClass}
        {...errorProps(id, error)}
        {...props}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </FieldShell>
  );
}
