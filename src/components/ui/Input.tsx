import { forwardRef, type InputHTMLAttributes } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={`w-full rounded-lg border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-ink-faint transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          hasError
            ? "border-rose-400 focus-visible:ring-rose-500"
            : "border-border-warm"
        } ${className}`}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
