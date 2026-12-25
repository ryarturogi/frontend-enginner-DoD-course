import type { Address } from "@/domain/address";
import type { Card } from "@/domain/payment";

export const address: Address = {
  fullName: "Ana Prueba",
  email: "ana@example.com",
  line1: "Calle Inventada 12",
  line2: "",
  city: "Santiago",
  postalCode: "51000",
  country: "DO",
};

export const card: Card = {
  cardName: "Ana Prueba",
  cardNumber: "9000000000001009",
  expiry: "12/29",
  cvc: "123",
};
