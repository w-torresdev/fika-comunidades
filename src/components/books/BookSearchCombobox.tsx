"use client";

import { Loader2, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { cn } from "@/lib/utils";
import type { BookSearchResultItem } from "@/modules/books/book.types";
import { ensureBookInCatalogAction } from "@/modules/books/reading.actions";

interface BookSearchComboboxProps {
  placeholder?: string;
  compact?: boolean;
  onSelectBook?: (book: { id: string; slug: string; title: string }) => void;
  className?: string;
}

export function BookSearchCombobox({
  placeholder = "Buscar livro por título, autor ou ISBN...",
  compact = false,
  onSelectBook,
  className = "",
}: BookSearchComboboxProps) {
  const router = useRouter();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookSearchResultItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSelecting, setIsSelecting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/books/search?q=${encodeURIComponent(trimmed)}&limit=8`,
          { signal: controller.signal },
        );
        const data = (await res.json()) as {
          items?: BookSearchResultItem[];
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? "Erro ao buscar livros.");
          setResults([]);
          setIsOpen(true);
        } else {
          setResults(data.items ?? []);
          setActiveIndex(-1);
          setIsOpen(true);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Não foi possível buscar livros.");
          setIsOpen(true);
        }
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleQueryChange(nextValue: string) {
    setQuery(nextValue);
    if (nextValue.trim().length < 2) {
      setResults([]);
      setError(null);
      setIsOpen(false);
      setIsLoading(false);
      setActiveIndex(-1);
    }
  }

  async function handleSelect(item: BookSearchResultItem) {
    if (isSelecting) return;
    setIsSelecting(true);
    setError(null);

    try {
      let bookId = item.id;
      let bookSlug = item.slug;

      if (!bookId || !bookSlug) {
        const res = await ensureBookInCatalogAction(item);
        if (!res.ok) {
          setError(res.error);
          setIsOpen(true);
          return;
        }
        bookId = res.data.id;
        bookSlug = res.data.slug;
      }

      setIsOpen(false);
      setQuery("");
      setResults([]);
      setActiveIndex(-1);

      if (onSelectBook) {
        onSelectBook({ id: bookId, slug: bookSlug, title: item.title });
      } else {
        router.push(`/livro/${bookSlug}`);
      }
    } finally {
      setIsSelecting(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
      return;
    }

    if (results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      const chosen = results[activeIndex];
      if (chosen) {
        void handleSelect(chosen);
      }
    }
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
          aria-hidden="true"
        />
        <input
          type="search"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-label="Buscar livros no catálogo"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (query.trim().length >= 2 && (results.length > 0 || error)) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-t-[3px] border border-b-2 border-rule border-b-ink-soft/40 bg-paper-raised pl-9 pr-9 text-sm text-ink-strong placeholder:text-ink-faint transition focus-visible:border-b-ink focus-visible:outline-none",
            compact ? "py-1.5" : "py-2.5",
          )}
        />
        {(isLoading || isSelecting) && (
          <Loader2
            className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-ink-faint"
            aria-hidden="true"
          />
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1.5 overflow-hidden rounded-[3px] border border-rule bg-paper-raised page-stack">
          {error ? (
            <div className="px-4 py-3 text-xs font-medium text-margin">
              {error}
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 font-serif text-sm italic text-ink-soft">
              Nenhum livro encontrado para &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <ul
              id={listboxId}
              role="listbox"
              className="max-h-80 divide-y divide-rule overflow-y-auto"
            >
              {results.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={`${item.isbn13 ?? item.googleBooksId ?? item.openLibraryKey ?? idx}`}
                    role="option"
                    aria-selected={isActive}
                  >
                    <button
                      type="button"
                      disabled={isSelecting}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors disabled:opacity-60",
                        isActive ? "bg-paper-shade" : "hover:bg-paper-shade/60",
                      )}
                    >
                      <BookCover
                        title={item.title}
                        coverUrl={item.coverUrl}
                        author={item.authors[0]}
                        size="xs"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-sm font-medium text-ink-strong">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-ink-soft">
                          {item.authors.join(", ")}
                          {item.publishedYear ? ` · ${item.publishedYear}` : ""}
                        </p>
                      </div>
                      <Badge
                        variant={item.inCatalog ? "ink" : "default"}
                        className="shrink-0"
                      >
                        {item.inCatalog ? "Catálogo" : "Abrir"}
                      </Badge>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
