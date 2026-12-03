import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface PageCardProps extends HTMLAttributes<HTMLElement> {
  as?: "div" | "article" | "section";
  padding?: "none" | "sm" | "md" | "lg";
  /** Orelha de página no canto. Cresce no hover se um ancestral tiver `group`. */
  dogEar?: boolean;
  /** Pilha de folhas embaixo do card. */
  stack?: boolean;
}

const PADDING_CLASSES: Record<NonNullable<PageCardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-6 sm:p-8",
};

/** Folha de papel: substitui o antigo Card. */
export function PageCard({
  as: Tag = "div",
  padding = "md",
  dogEar = false,
  stack = false,
  className = "",
  children,
  ...props
}: PageCardProps) {
  return (
    <Tag
      className={cn(
        "relative border border-rule bg-paper-raised",
        stack ? "page-stack" : "",
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {dogEar && <span className="dog-ear" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
