import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckoutSteps } from "@/components/checkout-steps";
import { PageHeading } from "@/components/page-heading";
import { TotalsList } from "@/components/totals-list";
import { countries } from "@/domain/countries";
import { readSession } from "@/server/current-session";
import { orders } from "@/server/services";
import styles from "./order.module.css";

export const metadata: Metadata = { title: "Order placed" };

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params;
  const [order, session] = await Promise.all([orders.find(id), readSession()]);
  // Someone else's order gets the same answer as an order that does not exist.
  if (!order || order.sessionId !== session?.id) notFound();

  const { address, totals } = order;

  return (
    <>
      <CheckoutSteps current="confirmation" />
      <PageHeading>Thank you. Your order is placed.</PageHeading>
      <div className="split">
        <div className={styles.details}>
          <p>
            Your order number is <strong className={styles.number}>{order.id}</strong>
          </p>
          <h2>Sending to</h2>
          <address className={styles.address}>
            {address.fullName}
            <br />
            {address.line1}
            {address.line2 && `, ${address.line2}`}
            <br />
            {address.city} {address.postalCode}
            <br />
            {countries[address.country]}
          </address>
          <h2>What happens next</h2>
          <p>
            In a real shop, a receipt would go to {address.email}. This one keeps the order in
            memory and forgets it when the server stops.
          </p>
          <Link className="button" href="/">
            Back to the shop
          </Link>
        </div>
        <section className="slip" aria-label="Order">
          <TotalsList totals={totals} withLines />
        </section>
      </div>
    </>
  );
}
