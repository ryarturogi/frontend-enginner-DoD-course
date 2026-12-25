import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AddressForm } from "@/app/checkout/address/address-form";
import { PaymentForm } from "@/app/checkout/payment/payment-form";
import { ErrorNotice } from "@/components/error-notice";

describe("AddressForm", () => {
  it("moves focus to the problems and ties each one to its field", async () => {
    const user = userEvent.setup();
    const action = vi.fn(async () => ({
      errors: { email: "Enter an email like name@example.com" },
      values: { fullName: "Ana Prueba", email: "ana@", country: "DO" },
    }));
    render(<AddressForm action={action} saved={{}} />);

    await user.click(screen.getByRole("button", { name: "Continue to payment" }));

    expect(await screen.findByRole("region", { name: /Check these fields/ })).toHaveFocus();
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toBeInvalid();
    expect(email).toHaveAccessibleDescription(/Enter an email like name@example.com/);
  });

  it("keeps what the person typed, the country included", async () => {
    const user = userEvent.setup();
    const values = { fullName: "Ana Prueba", country: "DO" };
    render(<AddressForm action={async () => ({ errors: { city: "x" }, values })} saved={{}} />);

    await user.click(screen.getByRole("button", { name: "Continue to payment" }));

    expect(await screen.findByDisplayValue("Ana Prueba")).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("DO");
  });
});

describe("PaymentForm", () => {
  it("shows that it is working, sends once, and keeps the card after a decline", async () => {
    const user = userEvent.setup();
    const answer = Promise.withResolvers<{ errors: object; message: string }>();
    const action = vi.fn(() => answer.promise);
    render(<PaymentForm action={action} checkoutId="c1" total="$28.00" />);

    await user.type(screen.getByRole("textbox", { name: "Card number" }), "9000");
    await user.click(screen.getByRole("button", { name: "Pay $28.00" }));
    await user.click(await screen.findByRole("button", { name: "Paying" }));
    expect(action).toHaveBeenCalledOnce();

    answer.resolve({ errors: {}, message: "The card was declined" });
    expect(await screen.findByRole("region", { name: "The card was declined" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "Card number" })).toHaveValue("9000");
  });
});

describe("ErrorNotice", () => {
  it("shows the support code, never the message, and offers a retry", async () => {
    const user = userEvent.setup();
    const retry = vi.fn();
    const error = Object.assign(new Error("db password is wrong"), { digest: "4711" });
    render(<ErrorNotice error={error} retry={retry} />);

    expect(screen.getByRole("heading")).toHaveFocus();
    expect(screen.getByText(/4711/)).toBeVisible();
    expect(screen.queryByText(/password/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
