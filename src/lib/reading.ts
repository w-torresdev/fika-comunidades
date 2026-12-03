export interface ReadingProgressValue {
  percent: number;
  current: number;
  total: number | null;
}

export function readingProgress(
  current: number,
  total: number | null | undefined
): ReadingProgressValue {
  const safeCurrent = Math.max(0, current);

  if (!total || total <= 0) {
    return { percent: 0, current: safeCurrent, total: null };
  }

  const clamped = Math.min(safeCurrent, total);
  return {
    percent: Math.round((clamped / total) * 100),
    current: clamped,
    total,
  };
}

export interface SpoilerMarker {
  page?: number | null;
  chapter?: number | null;
}

export function spoilerMarkerLabel({ page, chapter }: SpoilerMarker): string {
  if (page != null) return `Página ${page} em diante`;
  if (chapter != null) return `Capítulo ${chapter} em diante`;
  return "Contém spoiler";
}
