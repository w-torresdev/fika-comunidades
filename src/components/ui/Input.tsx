import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

/** Campo como linha de escrita: papel elevado, borda inferior marcada. */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full rounded-t-[3px] border border-b-2 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong placeholder:text-ink-faint transition focus-visible:outline-none disabled:bg-paper-shade",
          hasError
            ? "border-rule border-b-margin"
            : "border-rule border-b-ink-soft/40 focus-visible:border-b-ink",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";
