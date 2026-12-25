import type { ComponentProps, ReactNode } from "react";
import styles from "./field.module.css";

type Common = {
  name: string;
  label: string;
  hint?: string;
  error?: string | undefined;
  isOptional?: boolean;
};

type FieldProps = Common & Omit<ComponentProps<"input">, keyof Common | "id">;

export function Field({ label, hint, error, isOptional, ...input }: FieldProps) {
  return (
    <Wrapper {...{ label, hint, error, isOptional }} name={input.name}>
      <input {...input} {...describe({ name: input.name, hint, error, isOptional })} />
    </Wrapper>
  );
}

type SelectProps = Common & {
  options: Record<string, string>;
  placeholder: string;
} & Omit<ComponentProps<"select">, keyof Common | "id">;

export function SelectField({
  label,
  hint,
  error,
  isOptional,
  options,
  placeholder,
  ...select
}: SelectProps) {
  return (
    <Wrapper {...{ label, hint, error, isOptional }} name={select.name}>
      {/* The key remounts the list: React does not restore a select when it resets a form. */}
      <select
        key={String(select.defaultValue)}
        {...select}
        {...describe({ name: select.name, hint, error, isOptional })}
      >
        <option value="">{placeholder}</option>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </Wrapper>
  );
}

type Parts = {
  name: string;
  hint: string | undefined;
  error: string | undefined;
  isOptional: boolean | undefined;
};

/** Ties the control to its hint and its error, which is how a screen reader finds them. */
function describe({ name, hint, error, isOptional }: Parts) {
  const ids = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return {
    id: name,
    "aria-describedby": ids || undefined,
    "aria-invalid": error ? true : undefined,
    "aria-required": isOptional ? undefined : true,
  };
}

function Wrapper({
  name,
  label,
  hint,
  error,
  isOptional,
  children,
}: Parts & { label: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>
        {label}
        {isOptional && <span className={styles.optional}> (optional)</span>}
      </label>
      {hint && (
        <p id={`${name}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${name}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
