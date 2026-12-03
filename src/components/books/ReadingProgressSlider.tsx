"use client";

import { useRef, useState } from "react";
import { readingProgress } from "@/lib/reading";
import { cn } from "@/lib/utils";

export interface ReadingProgressSliderProps {
  current: number;
  total: number;
  disabled?: boolean;
  label?: string;
  className?: string;
  onChange: (page: number) => void;
  onCommit?: (page: number) => void;
}

/**
 * Linha de progresso interativa com fitilho marcador arrastável.
 * Mede coordenadas exclusivamente na trilha (excluindo os rótulos laterais)
 * e suporta mouse, toque e teclado (WCAG 2.1 AA slider).
 */
export function ReadingProgressSlider({
  current,
  total,
  disabled = false,
  label = "Marcador de página atual",
  className = "",
  onChange,
  onCommit,
}: ReadingProgressSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const p = readingProgress(current, total);
  const safeTotal = p.total ?? Math.max(1, total);
  const exactPercent = Math.min(
    100,
    Math.max(0, (p.current / safeTotal) * 100),
  );

  function pageFromClientX(clientX: number): number {
    const el = trackRef.current;
    if (!el || safeTotal <= 0) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * safeTotal);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (disabled) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);

    const nextPage = pageFromClientX(e.clientX);
    onChange(nextPage);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || disabled) return;
    const nextPage = pageFromClientX(e.clientX);
    onChange(nextPage);
  }

  function finishDrag(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!disabled && onCommit) {
      onCommit(pageFromClientX(e.clientX));
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    const bigStep = Math.max(10, Math.round(safeTotal * 0.05));
    let nextPage: number | null = null;

    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        nextPage = Math.min(safeTotal, p.current + 1);
        break;
      case "ArrowLeft":
      case "ArrowDown":
        nextPage = Math.max(0, p.current - 1);
        break;
      case "PageUp":
        nextPage = Math.min(safeTotal, p.current + bigStep);
        break;
      case "PageDown":
        nextPage = Math.max(0, p.current - bigStep);
        break;
      case "Home":
        nextPage = 0;
        break;
      case "End":
        nextPage = safeTotal;
        break;
      default:
        return;
    }

    e.preventDefault();
    onChange(nextPage);
    onCommit?.(nextPage);
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 text-xs tabular-nums text-ink-faint",
        className,
      )}
    >
      <span className="min-w-[3.75rem] shrink-0 font-medium text-ink-strong">
        p. {p.current}
      </span>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={p.current}
        aria-valuetext={`Página ${p.current} de ${safeTotal} (${p.percent}%)`}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onKeyDown={handleKeyDown}
        className={cn(
          "group/slider relative flex h-8 flex-1 touch-none select-none items-center rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper-raised",
          disabled
            ? "cursor-not-allowed opacity-60"
            : isDragging
              ? "cursor-grabbing"
              : "cursor-pointer",
        )}
      >
        {/* Linha de régua + preenchimento em tinta azul */}
        <div className="relative h-[2px] w-full bg-rule transition-[height] group-hover/slider:h-[3px]">
          <div
            className="absolute inset-y-0 left-0 bg-ink"
            style={{ width: `${exactPercent}%` }}
          />
        </div>

        {/* Fitilho marcador (alvo principal de arraste) */}
        <span
          aria-hidden="true"
          style={{ left: `${exactPercent}%` }}
          className={cn(
            " absolute top-1/2 -translate-x-1/2 -translate-y-1/2",
            disabled ? "" : isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {/* Indicador flutuante de página enquanto arrasta */}
          {isDragging && (
            <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-rule bg-paper-raised px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-strong shadow-sm">
              p. {p.current}
            </span>
          )}

          {/* Área de pega expandida invisível (28x32px) + fitilho chanfrado */}
          <span className="relative flex h-8 w-7 items-center justify-center">
            <span
              className={cn(
                "h-[22px] w-3 bg-margin transition-transform [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)]",
                isDragging
                  ? "scale-125"
                  : "group-hover/slider:scale-110",
              )}
            />
          </span>
        </span>
      </div>

      <span className="shrink-0 text-right">p. {safeTotal}</span>
    </div>
  );
}
