import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface MarginNoteProps {
  children: ReactNode;
  arrow?: "down-right" | "down-left" | "none";
  className?: string;
}

/**
 * Anotação à mão na margem. Só para telas de vitrine (máx. 2 por tela).
 * Decorativa: o conteúdo não deve carregar informação essencial.
 */
export function MarginNote({
  children,
  arrow = "none",
  className = "",
}: MarginNoteProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none inline-flex select-none flex-col font-hand text-[19px] font-medium leading-none text-ink -rotate-[4deg]",
        className,
      )}
    >
      <span>{children}</span>
      {arrow !== "none" && (
        <svg
          viewBox="0 0 60 34"
          fill="none"
          className={`mt-1 h-7 w-14 ${arrow === "down-left" ? "-scale-x-100 self-start" : "self-start"}`}
        >
          <path
            d="M4 3c2 16 14 26 46 27"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M43 24l8 6-9 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
