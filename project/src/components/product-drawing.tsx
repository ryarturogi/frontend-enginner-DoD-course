import type { ReactNode } from "react";
import type { ProductId } from "@/domain/catalog";

/** Line drawings, so that a page of products costs no image requests and follows the theme. */
const drawings: Record<ProductId, ReactNode> = {
  "field-notebook": (
    <>
      <path className="fill" d="M34 18h50a4 4 0 0 1 4 4v76a4 4 0 0 1-4 4H34z" />
      <path d="M34 18h50a4 4 0 0 1 4 4v76a4 4 0 0 1-4 4H34zM34 18v84M42 18v84" />
      <path className="mark" d="M74 18v84" />
      <path d="M50 36h16M50 44h10" />
    </>
  ),
  "pencil-set": (
    <>
      <path className="fill" d="M32 44h12v58H32zM54 44h12v58H54zM76 44h12v58H76z" />
      <path d="M32 44l6-20 6 20v58H32zM54 44l6-20 6 20v58H54zM76 44l6-20 6 20v58H76z" />
      <path d="M32 44h12M54 44h12M76 44h12M32 94h12M54 94h12M76 94h12" />
      <path className="mark" d="M60 48v42" />
    </>
  ),
  "bottled-ink": (
    <>
      <path className="fill" d="M34 72h52v22a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8z" />
      <path d="M48 42v8L36 60a6 6 0 0 0-2 5v29a8 8 0 0 0 8 8h36a8 8 0 0 0 8-8V65a6 6 0 0 0-2-5L72 50v-8M34 72h52" />
      <path d="M45 22h30v20H45zM52 22v20M60 22v20M68 22v20" />
    </>
  ),
  "desk-pad": (
    <>
      <path className="fill" d="M16 34h88v14H16z" />
      <path d="M16 34h88v56H16zM16 48h88M38 48v42M60 48v42M82 48v42M20 94h80M24 98h72" />
      <path className="mark" d="M66 70h11" />
    </>
  ),
  "brass-clips": (
    <>
      <path d="M36 92V36a10 10 0 0 1 20 0v50a6 6 0 0 1-12 0V42" />
      <path d="M66 94V38a10 10 0 0 1 20 0v50a6 6 0 0 1-12 0V44" />
      <path className="mark" d="M30 102h62" />
    </>
  ),
  "linen-tape": (
    <>
      <circle className="fill" cx="48" cy="54" r="30" />
      <circle cx="48" cy="54" r="30" />
      <circle className="hole" cx="48" cy="54" r="15" />
      <path d="M48 84h52V72H72M78 54a30 30 0 0 1-6 18" />
      <path className="mark" d="M78 78h16" />
    </>
  ),
};

export function ProductDrawing({
  id,
  className,
}: {
  id: ProductId;
  className?: string | undefined;
}) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={`drawing ${className ?? ""}`}>
      {drawings[id]}
    </svg>
  );
}
