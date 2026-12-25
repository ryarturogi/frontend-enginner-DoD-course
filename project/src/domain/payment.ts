import { z } from "zod";

function passesLuhn(digits: string): boolean {
  const sum = [...digits].reverse().reduce((total, char, index) => {
    const doubled = Number(char) * (index % 2 === 0 ? 1 : 2);
    return total + (doubled > 9 ? doubled - 9 : doubled);
  }, 0);
  return sum % 10 === 0;
}

function isInFuture(expiry: string, now: Date): boolean {
  const [month = 0, year = 0] = expiry.split("/").map(Number);
  // A card is valid through the last day of the month printed on it.
  return new Date(2000 + year, month, 1) > now;
}

export function paymentSchema(now: Date) {
  return z.object({
    cardName: z
      .string({ error: "Enter the name on the card" })
      .trim()
      .min(1, "Enter the name on the card")
      .max(120, "Use 120 characters or fewer"),
    cardNumber: z
      .string({ error: "Enter the card number" })
      .transform((value) => value.replace(/[\s-]/g, ""))
      .pipe(
        z
          .string()
          .min(1, "Enter the card number")
          .regex(/^\d{16}$/, "Enter the 16 digits of the card")
          .refine(passesLuhn, "Check the card number: a digit looks wrong")
          .refine((digits) => digits.startsWith("9000"), "Use one of the test cards on this page"),
      ),
    expiry: z
      .string({ error: "Enter the expiry date" })
      .trim()
      .min(1, "Enter the expiry date")
      .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Enter the date as MM/YY")
      .refine((value) => isInFuture(value, now), "This card has expired"),
    cvc: z
      .string({ error: "Enter the security code" })
      .trim()
      .min(1, "Enter the security code")
      .regex(/^\d{3}$/, "Enter the 3 digits of the security code"),
  });
}

export type Card = z.infer<ReturnType<typeof paymentSchema>>;
export type PaymentField = keyof Card;
