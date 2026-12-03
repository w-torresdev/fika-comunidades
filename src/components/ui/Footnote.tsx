import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Metadado em forma de nota de rodapé: "¹ lendo agora · 48 membros". */
export function Footnote({
  n = 1,
  children,
  className = "",
}: {
  n?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn("font-serif text-[13px] italic text-ink-faint", className)}
    >
      <sup className="mr-0.5 not-italic text-ink">{n}</sup>
      {children}
    </p>
  );
}
