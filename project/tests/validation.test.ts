import { describe, expect, it } from "vitest";
import { addressSchema } from "@/domain/address";
import { fieldErrors } from "@/domain/form";
import { paymentSchema } from "@/domain/payment";
import { address, card } from "./fixtures";

function errorsOf(result: { success: boolean; error?: unknown }) {
  if (result.success) return {};
  return fieldErrors(result.error as Parameters<typeof fieldErrors>[0]);
}

describe("address", () => {
  it("accepts a complete address and trims it", () => {
    const parsed = addressSchema.parse({ ...address, city: "  Santiago " });
    expect(parsed.city).toBe("Santiago");
  });

  it("reports every problem at once, including the postal code", () => {
    const result = addressSchema.safeParse({ ...address, fullName: " ", postalCode: "12" });
    expect(errorsOf(result)).toEqual({
      fullName: "Enter your full name",
      postalCode: "Enter a postal code like 10101",
    });
  });

  it.each([
    ["US", "10001-1234", true],
    ["ES", "10001-1234", false],
  ])("checks the postal code against the country: %s %s", (country, postalCode, isValid) => {
    expect(addressSchema.safeParse({ ...address, country, postalCode }).success).toBe(isValid);
  });

  it("survives input that no form would send", () => {
    expect(errorsOf(addressSchema.safeParse({ country: "XX" }))).toMatchObject({
      fullName: "Enter your full name",
      email: "Enter your email",
      country: "Choose a country",
    });
  });
});

describe("payment", () => {
  const now = new Date(2026, 11, 25);
  const check = (change: object) => errorsOf(paymentSchema(now).safeParse({ ...card, ...change }));

  it("accepts a card number with spaces", () => {
    const parsed = paymentSchema(now).parse({ ...card, cardNumber: "9000 0000 0000 1009" });
    expect(parsed.cardNumber).toBe("9000000000001009");
  });

  it("accepts a card in the last month printed on it", () => {
    expect(check({ expiry: "12/26" })).toEqual({});
  });

  it.each([
    [{ expiry: "11/26" }, { expiry: "This card has expired" }],
    [{ expiry: "13/29" }, { expiry: "Enter the date as MM/YY" }],
    [
      { cardNumber: "9000 0000 0000 1008" },
      { cardNumber: "Check the card number: a digit looks wrong" },
    ],
    [
      { cardNumber: "4111 1111 1111 1111" },
      { cardNumber: "Use one of the test cards on this page" },
    ],
    [{ cardNumber: "12" }, { cardNumber: "Enter the 16 digits of the card" }],
    [{ cvc: "12" }, { cvc: "Enter the 3 digits of the security code" }],
  ])("rejects %o", (change, errors) => {
    expect(check(change)).toEqual(errors);
  });
});
