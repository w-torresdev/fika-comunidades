import type { ReactNode } from "react";

/** Marca-texto. Anima ao entrar na tela (só em vitrine); `animated={false}` fica estático. */
export function Highlight({
  children,
  animated = true,
  className = "",
}: {
  children: ReactNode;
  animated?: boolean;
  className?: string;
}) {
  return (
    <span className={`${animated ? "highlight" : "highlight-static"} ${className}`}>
      {children}
    </span>
  );
}
