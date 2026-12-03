"use client";

import { ReadingStatus } from "@prisma/client";
import { Bookmark, Check } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { FormError } from "@/components/ui/FormError";
import { Input } from "@/components/ui/Input";
import { PageCard } from "@/components/ui/PageCard";
import {
  updateReadingProgressAction,
  upsertUserBookAction,
} from "@/modules/books/reading.actions";
import { ReadingProgressSlider } from "./ReadingProgressSlider";

const STATUS_LABELS: Record<ReadingStatus, string> = {
  WANT_TO_READ: "Quero ler",
  READING: "Lendo",
  COMPLETED: "Lido",
  ABANDONED: "Abandonado",
};

interface BookShelfControlProps {
  bookId: string;
  totalPages: number | null;
  isAuthenticated: boolean;
  initialUserBook: {
    status: ReadingStatus;
    currentPage: number;
    currentChapter: number | null;
    totalPagesOverride: number | null;
  } | null;
}

export function BookShelfControl({
  bookId,
  totalPages,
  isAuthenticated,
  initialUserBook,
}: BookShelfControlProps) {
  const [status, setStatus] = useState<ReadingStatus>(
    initialUserBook?.status ?? ReadingStatus.WANT_TO_READ,
  );
  const [hasEntry, setHasEntry] = useState(Boolean(initialUserBook));
  const [currentPage, setCurrentPage] = useState<number>(
    initialUserBook?.currentPage ?? 0,
  );
  const [currentChapter, setCurrentChapter] = useState<string>(
    initialUserBook?.currentChapter != null
      ? String(initialUserBook.currentChapter)
      : "",
  );
  const [editionPages, setEditionPages] = useState<string>(
    initialUserBook?.totalPagesOverride != null
      ? String(initialUserBook.totalPagesOverride)
      : "",
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (!isAuthenticated) {
    return (
      <PageCard padding="md" stack>
        <ChapterLabel>Sua estante</ChapterLabel>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Entre na sua conta para guardar este livro na estante e mover o
          fitilho até a página em que parou.
        </p>
        <Link
          href="/entrar"
          className={buttonClasses("primary", "sm", "mt-4")}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          Entrar para marcar leitura
        </Link>
      </PageCard>
    );
  }

  const parsedOverride =
    editionPages.trim() !== "" && Number(editionPages) > 0
      ? Math.floor(Number(editionPages))
      : null;
  const effectiveTotal = parsedOverride ?? totalPages;

  function deriveStatusForPage(
    nextPage: number,
    baseStatus: ReadingStatus,
  ): ReadingStatus {
    if (effectiveTotal && effectiveTotal > 0 && nextPage >= effectiveTotal) {
      return ReadingStatus.COMPLETED;
    }
    if (nextPage > 0) {
      if (!hasEntry || baseStatus === ReadingStatus.WANT_TO_READ) {
        return ReadingStatus.READING;
      }
      if (
        baseStatus === ReadingStatus.COMPLETED &&
        effectiveTotal &&
        nextPage < effectiveTotal
      ) {
        return ReadingStatus.READING;
      }
    }
    return baseStatus;
  }

  function handleStatusChange(nextStatus: ReadingStatus) {
    const nextPage =
      nextStatus === ReadingStatus.COMPLETED && effectiveTotal
        ? Math.max(currentPage, effectiveTotal)
        : nextStatus === ReadingStatus.WANT_TO_READ
          ? 0
          : currentPage;

    setStatus(nextStatus);
    setCurrentPage(nextPage);
    setFeedback(null);
    setError(null);

    startTransition(async () => {
      const res = await upsertUserBookAction({
        bookId,
        status: nextStatus,
        currentPage: nextPage,
        currentChapter: currentChapter ? Number(currentChapter) : null,
        totalPagesOverride: parsedOverride,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setHasEntry(true);
      setStatus(res.data.status);
      setCurrentPage(res.data.currentPage);
      setFeedback(`Marcado como "${STATUS_LABELS[res.data.status]}".`);
    });
  }

  function handleSliderChange(nextPage: number) {
    setCurrentPage(nextPage);
    setStatus((prev) => deriveStatusForPage(nextPage, prev));
    setFeedback(null);
    setError(null);
  }

  function handleSliderCommit(committedPage: number) {
    const nextStatus = deriveStatusForPage(committedPage, status);
    setCurrentPage(committedPage);
    setStatus(nextStatus);
    setFeedback(null);
    setError(null);

    startTransition(async () => {
      const res = await updateReadingProgressAction({
        bookId,
        status: nextStatus,
        currentPage: committedPage,
        currentChapter: currentChapter ? Number(currentChapter) : null,
        totalPagesOverride: parsedOverride,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setHasEntry(true);
      setStatus(res.data.status);
      setCurrentPage(res.data.currentPage);
      setFeedback(`Marcador salvo na página ${res.data.currentPage}.`);
    });
  }

  function handleProgressSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setError(null);

    const nextStatus = deriveStatusForPage(currentPage, status);

    startTransition(async () => {
      const res = await updateReadingProgressAction({
        bookId,
        status: nextStatus,
        currentPage,
        currentChapter: currentChapter ? Number(currentChapter) : null,
        totalPagesOverride: parsedOverride,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setHasEntry(true);
      setStatus(res.data.status);
      setCurrentPage(res.data.currentPage);
      setFeedback(`Progresso salvo na página ${res.data.currentPage}.`);
    });
  }

  return (
    <PageCard padding="md" stack>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <ChapterLabel>
          {hasEntry ? "Na sua estante" : "Marcar leitura"}
        </ChapterLabel>
        {effectiveTotal && effectiveTotal > 0 && (
          <span className="font-serif text-xs italic text-ink-faint">
            arraste o fitilho para marcar onde parou
          </span>
        )}
      </div>

      {/* Seletor de status estilo carimbo Marginália */}
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Status de leitura">
        {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((key) => {
          const active = hasEntry && status === key;
          return (
            <button
              key={key}
              type="button"
              disabled={isPending}
              aria-pressed={active}
              onClick={() => handleStatusChange(key)}
              className={`rounded-[3px] px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                active
                  ? "bg-ink-strong text-paper-raised"
                  : "border border-rule bg-paper text-ink-soft hover:border-ink/40 hover:text-ink-strong"
              }`}
            >
              {STATUS_LABELS[key]}
            </button>
          );
        })}
      </div>

      {/* Fitilho marcador arrastável */}
      {effectiveTotal && effectiveTotal > 0 ? (
        <div className="mt-5">
          <ReadingProgressSlider
            current={currentPage}
            total={effectiveTotal}
            disabled={isPending}
            onChange={handleSliderChange}
            onCommit={handleSliderCommit}
          />
        </div>
      ) : (
        <p className="mt-4 font-serif text-xs italic text-ink-faint">
          Informe o total de páginas da sua edição abaixo para habilitar o
          fitilho marcador.
        </p>
      )}

      {/* Campos exatos de página, capítulo e edição */}
      <form
        onSubmit={handleProgressSubmit}
        className="mt-4 grid grid-cols-2 gap-3 border-t border-rule pt-4 sm:flex sm:flex-wrap sm:items-end"
      >
        <div className="sm:w-28">
          <label
            htmlFor="currentPage"
            className="block text-xs font-medium text-ink-soft"
          >
            Página atual
          </label>
          <Input
            id="currentPage"
            type="number"
            min={0}
            max={effectiveTotal ?? undefined}
            value={currentPage}
            onChange={(e) => {
              const val = Math.max(0, Number(e.target.value) || 0);
              setCurrentPage(val);
            }}
            className="mt-1 py-1.5 tabular-nums"
          />
        </div>

        <div className="sm:w-28">
          <label
            htmlFor="currentChapter"
            className="block text-xs font-medium text-ink-soft"
          >
            Capítulo
          </label>
          <Input
            id="currentChapter"
            type="number"
            min={0}
            value={currentChapter}
            onChange={(e) => setCurrentChapter(e.target.value)}
            placeholder="Opcional"
            className="mt-1 py-1.5 tabular-nums"
          />
        </div>

        <div className="col-span-2 sm:w-32">
          <label
            htmlFor="editionPages"
            className="block text-xs font-medium text-ink-soft"
          >
            Págs. da edição
          </label>
          <Input
            id="editionPages"
            type="number"
            min={1}
            value={editionPages}
            onChange={(e) => setEditionPages(e.target.value)}
            placeholder={totalPages ? String(totalPages) : "Ex: 320"}
            className="mt-1 py-1.5 tabular-nums"
          />
        </div>

        <div className="col-span-2 sm:ml-auto sm:w-auto">
          <Button
            type="submit"
            variant="ink"
            size="sm"
            isLoading={isPending}
            className="w-full sm:w-auto"
          >
            {!isPending && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            Salvar progresso
          </Button>
        </div>
      </form>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 font-serif text-xs italic text-ink"
        >
          {feedback}
        </p>
      )}
      {error && <FormError className="mt-3">{error}</FormError>}
    </PageCard>
  );
}
