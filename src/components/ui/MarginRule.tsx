import type { ReactNode } from "react";

/** Área de conteúdo com a linha vermelha de margem de caderno à esquerda. */
export function MarginRule({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`margin-rule relative pl-6 sm:pl-24 ${className}`}>{children}</div>;
}
