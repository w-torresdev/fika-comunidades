import type { ReactNode } from "react";

/** Aviso de erro em formulários: anotação em vermelho de margem. */
export function FormError({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="alert"
      className={`border-l-2 border-margin bg-margin/5 px-3.5 py-2.5 text-sm text-margin ${className}`}
    >
      {children}
    </div>
  );
}
