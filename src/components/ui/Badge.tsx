import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "default" | "ink" | "margin" | "highlight";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

/** Etiqueta tipo carimbo. */
const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "border-rule text-ink-soft",
  ink: "border-ink/50 text-ink",
  margin: "border-margin/50 text-margin",
  highlight: "border-transparent bg-highlighter-soft text-ink-strong",
};

export function Badge({
  className = "",
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-[2px] border px-2 py-0.5 text-[11px] font-semibold tracking-wide",
        VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
