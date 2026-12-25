"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type AddressField, addressSchema } from "@/domain/address";
import { type FormState, fieldErrors } from "@/domain/form";
import { type PaymentField, paymentSchema } from "@/domain/payment";
import { ensureSession, readSession, requestId } from "@/server/current-session";
import { log } from "@/server/log";
import { placeOrder, sessions } from "@/server/services";

export async function saveAddress(
  _previous: FormState<AddressField>,
  form: FormData,
): Promise<FormState<AddressField>> {
  const typed = Object.fromEntries(form);
  const parsed = addressSchema.safeParse(typed);

  if (!parsed.success) {
    const errors = fieldErrors<AddressField>(parsed.error);
    log("info", "address.rejected", {
      requestId: await requestId(),
      invalidFields: Object.keys(errors),
    });
    return { errors, values: typed as FormState<AddressField>["values"] & object };
  }

  const session = await ensureSession();
  await sessions.save({ ...session, address: parsed.data });
  redirect("/checkout/payment");
}

export async function pay(
  _previous: FormState<PaymentField>,
  form: FormData,
): Promise<FormState<PaymentField>> {
  const parsed = paymentSchema(new Date()).safeParse(Object.fromEntries(form));
  const id = await requestId();

  if (!parsed.success) {
    const errors = fieldErrors<PaymentField>(parsed.error);
    log("info", "payment.rejected", { requestId: id, invalidFields: Object.keys(errors) });
    // The values are not sent back: a card number should not travel more than it must.
    return { errors };
  }

  const session = await readSession();
  if (!session) redirect("/cart");

  const result = await placeOrder({
    sessionId: session.id,
    checkoutId: String(form.get("checkoutId")),
    card: parsed.data,
    requestId: id,
  });

  switch (result.status) {
    case "placed":
      // The header shows the cart, and the cart is now empty.
      revalidatePath("/", "layout");
      redirect(`/orders/${result.orderId}`);
      break;
    case "incomplete":
      redirect(result.missing === "cart" ? "/cart" : "/checkout/address");
      break;
    case "declined":
      return {
        errors: {},
        message: "The card was declined and nothing was charged. Try another card.",
      };
    case "unanswered":
      return {
        errors: {},
        message:
          "The payment service did not answer in time. Press Pay again: if the first try went through, we will find it and you will not pay twice.",
      };
    case "outdated":
      return {
        errors: {},
        message:
          "Your cart changed in another tab, so nothing was charged. Reload this page to see the new total.",
      };
  }
}
