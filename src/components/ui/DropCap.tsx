import type { ReactNode } from "react";

/** Parágrafo com letra capitular em tinta azul. */
export function DropCap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`drop-cap ${className}`}>{children}</p>;
}
