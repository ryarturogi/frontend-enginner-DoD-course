export type Product = {
  id: string;
  name: string;
  detail: string;
  priceCents: number;
};

export const catalog = [
  {
    id: "field-notebook",
    name: "Field notebook",
    detail: "A5, dotted, 120 pages",
    priceCents: 1450,
  },
  {
    id: "pencil-set",
    name: "Pencil set",
    detail: "Six cedar pencils, HB to 4B",
    priceCents: 1200,
  },
  { id: "bottled-ink", name: "Bottled ink", detail: "30 ml, deep blue", priceCents: 1800 },
  { id: "desk-pad", name: "Desk pad", detail: "50 weekly sheets", priceCents: 2200 },
  { id: "brass-clips", name: "Brass clips", detail: "Box of twelve", priceCents: 950 },
  { id: "linen-tape", name: "Linen tape", detail: "Two rolls, 15 mm", priceCents: 700 },
] as const satisfies readonly Product[];

export type ProductId = (typeof catalog)[number]["id"];

export function findProduct(id: string): (Product & { id: ProductId }) | undefined {
  return catalog.find((product) => product.id === id);
}
