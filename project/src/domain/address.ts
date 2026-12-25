import { z } from "zod";
import { type CountryCode, countries } from "./countries";

const postalRules: Record<CountryCode, { pattern: RegExp; example: string }> = {
  DO: { pattern: /^\d{5}$/, example: "10101" },
  ES: { pattern: /^\d{5}$/, example: "28013" },
  MX: { pattern: /^\d{5}$/, example: "06000" },
  US: { pattern: /^\d{5}(-\d{4})?$/, example: "10001" },
};

const text = (message: string) =>
  z.string({ error: message }).trim().min(1, message).max(120, "Use 120 characters or fewer");

const fields = z.object({
  fullName: text("Enter your full name"),
  email: z
    .string({ error: "Enter your email" })
    .trim()
    .min(1, "Enter your email")
    .max(254, "Use 254 characters or fewer")
    .pipe(z.email("Enter an email like name@example.com")),
  line1: text("Enter your street and number"),
  line2: z.string().trim().max(120, "Use 120 characters or fewer").default(""),
  city: text("Enter your city"),
  postalCode: text("Enter your postal code"),
  country: z.enum(Object.keys(countries) as [CountryCode], { error: "Choose a country" }),
});

const postalFields = fields.pick({ postalCode: true, country: true });

export const addressSchema = fields.refine(
  ({ postalCode, country }) => postalRules[country].pattern.test(postalCode),
  {
    path: ["postalCode"],
    error: ({ input }) =>
      `Enter a postal code like ${postalRules[(input as { country: CountryCode }).country].example}`,
    // By default Zod skips this rule while any other field is wrong, and the person would
    // discover the postal code problem only on the second try.
    when: ({ value }) => postalFields.safeParse(value).success,
  },
);

export type Address = z.infer<typeof addressSchema>;
export type AddressField = keyof Address;
