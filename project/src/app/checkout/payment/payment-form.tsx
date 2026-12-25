"use client";

import { type SubmitEvent, startTransition, useActionState } from "react";
import { ErrorSummary } from "@/components/error-summary";
import { Field } from "@/components/field";
import { SubmitButton } from "@/components/submit-button";
import type { FormState } from "@/domain/form";
import type { PaymentField } from "@/domain/payment";
import { testCards } from "@/domain/test-cards";
import styles from "./payment.module.css";

type State = FormState<PaymentField>;
type Props = {
  action: (previous: State, form: FormData) => Promise<State>;
  checkoutId: string;
  total: string;
};

export function PaymentForm({ action, checkoutId, total }: Props) {
  const [state, formAction, isPending] = useActionState(action, { errors: {} });

  // React empties a form after its action runs. The server does not send card details back, so
  // this keeps what the person typed by running the action without letting React reset the form.
  function keepValues(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const form = new FormData(event.currentTarget);
    startTransition(() => formAction(form));
  }

  return (
    <form action={formAction} onSubmit={keepValues} noValidate className="form">
      <ErrorSummary state={state} />
      <aside className={styles.cards} aria-label="Test cards">
        <p>Use a test card with any future date and any three digits.</p>
        <dl>
          <dt>Approved</dt>
          <dd>{testCards.approved}</dd>
          <dt>Declined</dt>
          <dd>{testCards.declined}</dd>
          <dt>No answer</dt>
          <dd>{testCards.unanswered}</dd>
        </dl>
      </aside>
      <input type="hidden" name="checkoutId" value={checkoutId} />
      <Field
        label="Name on card"
        name="cardName"
        autoComplete="cc-name"
        error={state.errors.cardName}
      />
      <Field
        label="Card number"
        name="cardNumber"
        inputMode="numeric"
        autoComplete="cc-number"
        error={state.errors.cardNumber}
      />
      <div className="form-row">
        <Field
          label="Expiry date"
          hint="MM/YY"
          name="expiry"
          autoComplete="cc-exp"
          error={state.errors.expiry}
        />
        <Field
          label="Security code"
          hint="3 digits"
          name="cvc"
          inputMode="numeric"
          autoComplete="cc-csc"
          error={state.errors.cvc}
        />
      </div>
      <SubmitButton pendingLabel="Paying" isPending={isPending}>
        Pay {total}
      </SubmitButton>
    </form>
  );
}
