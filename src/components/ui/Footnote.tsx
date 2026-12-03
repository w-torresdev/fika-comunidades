import type { ReactNode } from "react";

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
    <p className={`font-serif text-[13px] italic text-ink-faint ${className}`}>
      <sup className="mr-0.5 not-italic text-ink">{n}</sup>
      {children}
    </p>
  );
}
