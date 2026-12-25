import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";
import { WebVitals } from "@/components/web-vitals";
import { priceCart } from "@/domain/cart";
import { readSession } from "@/server/current-session";
import "./globals.css";
import styles from "./layout.module.css";

const familjen = localFont({
  src: "../../node_modules/@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2",
  weight: "400 700",
  display: "swap",
  variable: "--font-familjen",
});

export const metadata: Metadata = {
  title: { template: "%s | Quillfen", default: "Quillfen, paper and ink" },
  description:
    "An invented stationery shop, built to show a checkout that meets its Definition of Done.",
  robots: { index: false },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#12151e" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await readSession();
  const { itemCount } = priceCart(session?.cart ?? []);

  return (
    <html lang="en" className={familjen.variable}>
      <body>
        <a className="skip-link" href="#content">
          Skip to content
        </a>
        <header className={styles.header}>
          <Link className={styles.name} href="/">
            Quillfen
          </Link>
          <Link className={styles.cart} href="/cart">
            Cart
            <span className={styles.count}>
              {itemCount}
              <span className="visually-hidden">{itemCount === 1 ? " item" : " items"}</span>
            </span>
          </Link>
        </header>
        <main id="content" className={styles.main}>
          {children}
        </main>
        <footer className={styles.footer}>
          Quillfen is an invented shop. Nothing here is for sale and no payment is real.
        </footer>
        <WebVitals />
      </body>
    </html>
  );
}
