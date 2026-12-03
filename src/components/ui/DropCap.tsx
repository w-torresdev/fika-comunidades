import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Parágrafo com letra capitular em tinta azul. */
export function DropCap({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("drop-cap", className)}>{children}</p>;
}
