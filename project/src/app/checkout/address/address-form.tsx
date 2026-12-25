"use client";

import { useActionState } from "react";
import { ErrorSummary } from "@/components/error-summary";
import { Field, SelectField } from "@/components/field";
import { SubmitButton } from "@/components/submit-button";
import type { AddressField } from "@/domain/address";
import { countries } from "@/domain/countries";
import type { FormState } from "@/domain/form";

type State = FormState<AddressField>;
type Props = {
  action: (previous: State, form: FormData) => Promise<State>;
  saved: NonNullable<State["values"]>;
};

export function AddressForm({ action, saved }: Props) {
  const [state, formAction] = useActionState(action, { errors: {}, values: saved });
  const field = (name: AddressField) => ({
    name,
    defaultValue: state.values?.[name] ?? "",
    error: state.errors[name],
  });

  return (
    // noValidate: the server checks every field and shows all the problems at once, in our words.
    <form action={formAction} noValidate className="form">
      <ErrorSummary state={state} />
      <Field label="Full name" autoComplete="name" {...field("fullName")} />
      <Field
        label="Email"
        hint="For the receipt. This demo sends nothing."
        type="email"
        autoComplete="email"
        {...field("email")}
      />
      <Field label="Street and number" autoComplete="address-line1" {...field("line1")} />
      <Field
        label="Apartment, floor or suite"
        isOptional
        autoComplete="address-line2"
        {...field("line2")}
      />
      <div className="form-row">
        <Field label="City" autoComplete="address-level2" {...field("city")} />
        <Field label="Postal code" autoComplete="postal-code" {...field("postalCode")} />
      </div>
      <SelectField
        label="Country"
        autoComplete="country"
        placeholder="Choose a country"
        options={countries}
        {...field("country")}
      />
      <SubmitButton pendingLabel="Saving">Continue to payment</SubmitButton>
    </form>
  );
}
