import type { HTMLAttributes } from "react";

type BadgeVariant = "default" | "accent" | "success" | "warning" | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  mono?: boolean;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-surface-subtle text-ink-muted",
  accent: "bg-accent-soft text-accent",
  success: "bg-sage-soft text-sage",
  warning: "bg-accent-soft text-accent",
  neutral: "bg-surface-subtle text-foreground",
};

export function Badge({
  className = "",
  variant = "default",
  mono = false,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium ${
        mono ? "font-mono text-[11px] uppercase tracking-wider" : "text-xs"
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
