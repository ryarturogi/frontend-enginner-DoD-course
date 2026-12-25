"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { MAX_QUANTITY, quantityOf, setQuantity } from "@/domain/cart";
import { catalog } from "@/domain/catalog";
import { ensureSession, saveCart } from "@/server/current-session";

const productId = z.enum(catalog.map((product) => product.id));
const quantity = z.coerce.number().int().min(0).max(MAX_QUANTITY);

// A Server Action is a public endpoint. Only a tampered request can fail these two parses, so
// they throw instead of explaining the problem.
export async function addToCart(form: FormData) {
  const id = productId.parse(form.get("productId"));
  const session = await ensureSession();
  await saveCart(session, setQuantity(session.cart, id, quantityOf(session.cart, id) + 1));
  revalidatePath("/", "layout");
}

export async function changeQuantity(form: FormData) {
  const id = productId.parse(form.get("productId"));
  const wanted = quantity.parse(form.get("quantity"));
  const session = await ensureSession();
  await saveCart(session, setQuantity(session.cart, id, wanted));
  revalidatePath("/", "layout");
}
