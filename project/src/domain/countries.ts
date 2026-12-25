export const countries = {
  DO: "Dominican Republic",
  ES: "Spain",
  MX: "Mexico",
  US: "United States",
} as const;

export type CountryCode = keyof typeof countries;
