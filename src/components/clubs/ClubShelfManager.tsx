"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BookSearchCombobox } from "@/components/books/BookSearchCombobox";
import { BookCover } from "@/components/ui/BookCover";
import { Button } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";
import { FormError } from "@/components/ui/FormError";
import { PageCard } from "@/components/ui/PageCard";
import {
  removeClubBookAction,
  setClubBookAction,
} from "@/modules/clubs/club.actions";

interface ShelfBookItem {
  id: string;
  bookId: string;
  status: "CURRENT" | "WISHLIST" | "COMPLETED";
  book: {
    id: string;
    slug: string;
    title: string;
    authors: string[];
    coverUrl: string | null;
    pageCount: number | null;
  };
}

interface ClubShelfManagerProps {
  clubId: string;
  canManage: boolean;
  current: ShelfBookItem[];
  wishlist: ShelfBookItem[];
  completed: ShelfBookItem[];
}

export function ClubShelfManager({
  clubId,
  canManage,
  current,
  wishlist,
  completed,
}: ClubShelfManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [targetShelf, setTargetShelf] = useState<"CURRENT" | "WISHLIST">(
    "CURRENT",
  );
  const [error, setError] = useState<string | null>(null);

  function handleSetStatus(
    bookId: string,
    status: "CURRENT" | "WISHLIST" | "COMPLETED",
  ) {
    setError(null);
    startTransition(async () => {
      const res = await setClubBookAction({ clubId, bookId, status });
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  function handleRemove(bookId: string) {
    setError(null);
    startTransition(async () => {
      const res = await removeClubBookAction(clubId, bookId);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  function renderSection(
    title: string,
    subtitle: string,
    emptyMessage: string,
    items: ShelfBookItem[],
  ) {
    return (
      <section className="space-y-4">
        <div>
          <ChapterLabel>{subtitle}</ChapterLabel>
          <h2 className="mt-1 font-serif text-2xl font-normal tracking-tight text-ink-strong">
            {title}
          </h2>
        </div>

        {items.length === 0 ? (
          <PageCard padding="md">
            <p className="font-serif text-sm italic text-ink-faint">
              {emptyMessage}
            </p>
          </PageCard>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {items.map((item) => (
              <PageCard
                key={item.id}
                padding="md"
                dogEar
                stack={item.status === "CURRENT"}
                className="group flex flex-col justify-between gap-4 transition hover:-translate-y-0.5 focus-within:ring-2 focus-within:ring-ink"
              >
                <div className="flex gap-4">
                  <BookCover
                    title={item.book.title}
                    coverUrl={item.book.coverUrl}
                    author={item.book.authors[0]}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/livro/${item.book.slug}`}
                      className="font-serif text-lg font-normal leading-snug text-ink-strong transition-colors after:absolute after:inset-0 after:content-[''] hover:text-ink focus-visible:outline-none"
                    >
                      {item.book.title}
                    </Link>
                    {item.book.authors.length > 0 && (
                      <p className="mt-1 truncate text-xs text-ink-soft">
                        {item.book.authors.join(", ")}
                      </p>
                    )}
                    {item.book.pageCount && (
                      <Footnote className="mt-2 block">
                        <span className="tabular-nums">
                          {item.book.pageCount}
                        </span>{" "}
                        páginas
                      </Footnote>
                    )}
                  </div>
                </div>

                {canManage && (
                  <div className="relative z-10 flex flex-wrap gap-2 border-t border-rule pt-3">
                    {item.status !== "CURRENT" && (
                      <Button
                        size="sm"
                        variant="ink"
                        disabled={isPending}
                        onClick={() => handleSetStatus(item.bookId, "CURRENT")}
                      >
                        Ler agora
                      </Button>
                    )}
                    {item.status !== "WISHLIST" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => handleSetStatus(item.bookId, "WISHLIST")}
                      >
                        Próximas
                      </Button>
                    )}
                    {item.status !== "COMPLETED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() =>
                          handleSetStatus(item.bookId, "COMPLETED")
                        }
                      >
                        Concluir
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={isPending}
                      onClick={() => handleRemove(item.bookId)}
                    >
                      Remover
                    </Button>
                  </div>
                )}
              </PageCard>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="space-y-10">
      {error && <FormError>{error}</FormError>}

      {canManage && (
        <PageCard padding="md" stack>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <ChapterLabel>Curadoria da estante</ChapterLabel>
              <h2 className="mt-0.5 font-serif text-lg font-normal text-ink-strong">
                Adicionar livro ao clube
              </h2>
            </div>

            <div
              role="group"
              aria-label="Destino na estante"
              className="inline-flex rounded-[3px] border border-rule bg-paper p-0.5 text-xs"
            >
              <button
                type="button"
                aria-pressed={targetShelf === "CURRENT"}
                onClick={() => setTargetShelf("CURRENT")}
                className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                  targetShelf === "CURRENT"
                    ? "bg-ink-strong text-paper-raised"
                    : "text-ink-soft hover:text-ink-strong"
                }`}
              >
                Definir como leitura atual
              </button>
              <button
                type="button"
                aria-pressed={targetShelf === "WISHLIST"}
                onClick={() => setTargetShelf("WISHLIST")}
                className={`rounded-[2px] px-2.5 py-1 font-medium transition-colors ${
                  targetShelf === "WISHLIST"
                    ? "bg-ink-strong text-paper-raised"
                    : "text-ink-soft hover:text-ink-strong"
                }`}
              >
                Lista de desejos
              </button>
            </div>
          </div>

          <div className="mt-4">
            <BookSearchCombobox
              placeholder="Busque por título, autor ou ISBN para incluir na estante..."
              onSelectBook={(book) => handleSetStatus(book.id, targetShelf)}
            />
          </div>
        </PageCard>
      )}

      {renderSection(
        "Leitura atual",
        "Em andamento",
        "Nenhum livro escolhido para a leitura atual do clube.",
        current,
      )}
      {renderSection(
        "Próximas leituras",
        "Lista de desejos",
        "A fila de próximas leituras ainda está em branco.",
        wishlist,
      )}
      {renderSection(
        "Histórico coletivo",
        "Leituras concluídas",
        "Os livros finalizados pelo clube ficarão guardados aqui.",
        completed,
      )}
    </div>
  );
}
