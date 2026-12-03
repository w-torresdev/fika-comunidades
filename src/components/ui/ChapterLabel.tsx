import type { ReactNode } from "react";

/** Sobretítulo de seção, como abertura de capítulo: "Capítulo I — onde tudo começa". */
export function ChapterLabel({
  children,
  as: Tag = "p",
  className = "",
}: {
  children: ReactNode;
  as?: "p" | "span";
  className?: string;
}) {
  return (
    <Tag className={`font-serif text-[15px] italic text-ink-faint ${className}`}>
      {children}
    </Tag>
  );
}
