import { readingProgress } from "@/lib/reading";
import { cn } from "@/lib/utils";

export interface ReadingProgressProps {
  current: number;
  total: number | null;
  className?: string;
  label?: string;
}

/** Linha de progresso com fitilho marcador na página atual. */
export function ReadingProgress({
  current,
  total,
  className = "",
  label = "Progresso de leitura",
}: ReadingProgressProps) {
  const p = readingProgress(current, total);

  if (p.total === null) {
    return (
      <p className={cn("text-xs tabular-nums text-ink-faint", className)}>
        p. {p.current}
      </p>
    );
  }

  const exactPercent =
    p.total > 0 ? Math.min(100, Math.max(0, (p.current / p.total) * 100)) : 0;

  return (
    <div
      className={cn(
        "flex items-center gap-3 text-[11px] tabular-nums text-ink-faint",
        className,
      )}
    >
      <span>p. {p.current}</span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={p.total}
        aria-valuenow={p.current}
        aria-valuetext={`Página ${p.current} de ${p.total} (${p.percent}%)`}
        className="relative h-[2px] flex-1 bg-rule"
      >
        <div
          className="absolute inset-y-0 left-0 bg-ink"
          style={{ width: `${exactPercent}%` }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-[9px] h-[18px] w-2 -translate-x-1/2 bg-margin [clip-path:polygon(0_0,100%_0,100%_100%,50%_75%,0_100%)]"
          style={{ left: `${exactPercent}%` }}
        />
      </div>
      <span>p. {p.total}</span>
    </div>
  );
}
