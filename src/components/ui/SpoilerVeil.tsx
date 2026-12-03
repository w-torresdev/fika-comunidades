import type { ReactNode } from "react";
import { PenLine } from "lucide-react";
import { spoilerMarkerLabel } from "@/lib/reading";
import { cn } from "@/lib/utils";

export interface SpoilerVeilProps {
  page?: number | null;
  chapter?: number | null;
  /** Ação opcional (ex.: botão "Revelar" ou "Atualizar progresso"). */
  action?: ReactNode;
  className?: string;
}

/**
 * Trecho ainda não lido. Puramente visual: NUNCA recebe o conteúdo escondido —
 * o servidor decide o que é enviado (PRD §4.3, zero-leak).
 */
export function SpoilerVeil({
  page,
  chapter,
  action,
  className = "",
}: SpoilerVeilProps) {
  return (
    <div
      className={cn(
        "spoiler-hatch flex flex-wrap items-center gap-3 border-[1.5px] border-dashed border-ink/70 px-4 py-3 text-sm text-ink",
        className,
      )}
    >
      <PenLine className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-1">
        <span className="font-serif text-[15px] font-medium italic">
          {spoilerMarkerLabel({ page, chapter })}.
        </span>{" "}
        Esta conversa abre quando você chegar lá.
      </p>
      {action}
    </div>
  );
}
