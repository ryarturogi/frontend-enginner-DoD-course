import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="notice">
      <h1>We cannot find that page</h1>
      <p>The link may be old, or the order may belong to another browser.</p>
      <Link className="button" href="/">
        Go to the shop
      </Link>
    </div>
  );
}
