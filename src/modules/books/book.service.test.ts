import { Prisma, type Book } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockFindMany = vi.fn();
const mockFindUnique = vi.fn();
const mockCreate = vi.fn();
const mockSearchGoogleBooks = vi.fn();
const mockSearchOpenLibrary = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    book: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));

vi.mock("./providers/google-books.adapter", () => ({
  searchGoogleBooks: (...args: unknown[]) => mockSearchGoogleBooks(...args),
}));

vi.mock("./providers/open-library.adapter", () => ({
  searchOpenLibrary: (...args: unknown[]) => mockSearchOpenLibrary(...args),
}));

import {
  clearExternalSearchCache,
  ensureBookInCatalog,
  searchBooksHybrid,
} from "./book.service";

function makeDbBook(overrides: Partial<Book> = {}): Book {
  const now = new Date();
  return {
    id: "book-1",
    slug: "duna-frank-herbert",
    isbn13: "9788576573135",
    isbn10: "857657313X",
    googleBooksId: "gb-duna",
    openLibraryKey: null,
    title: "Duna",
    subtitle: null,
    authors: ["Frank Herbert"],
    synopsis: "Clássico da ficção científica.",
    coverUrl: "https://books.google.com/books/content?id=gb-duna",
    pageCount: 680,
    publishedYear: 1965,
    publisher: "Aleph",
    language: "pt",
    categories: ["Ficção científica"],
    averageRating: 4.8,
    ratingsCount: 12,
    source: "GOOGLE_BOOKS",
    lastSyncedAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("book.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearExternalSearchCache();
  });

  it("does NOT call external APIs when a saved book in DB matches the query", async () => {
    const saved = makeDbBook();
    mockFindMany.mockResolvedValueOnce([saved]);

    const items = await searchBooksHybrid("Duna Frank Herbert", 8);

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: "book-1",
      slug: "duna-frank-herbert",
      inCatalog: true,
    });
    expect(mockSearchGoogleBooks).not.toHaveBeenCalled();
    expect(mockSearchOpenLibrary).not.toHaveBeenCalled();
  });

  it("falls back transparently to Open Library when Google Books fails or times out", async () => {
    mockFindMany.mockResolvedValueOnce([]);
    mockSearchGoogleBooks.mockRejectedValueOnce(new Error("TimeoutError"));
    mockSearchOpenLibrary.mockResolvedValueOnce([
      {
        source: "OPEN_LIBRARY",
        openLibraryKey: "/works/OL893415W",
        isbn13: "9780441172719",
        title: "Dune",
        authors: ["Frank Herbert"],
        categories: ["Sci-Fi"],
      },
    ]);

    const items = await searchBooksHybrid("Dune Messiah", 8);

    expect(mockSearchGoogleBooks).toHaveBeenCalledOnce();
    expect(mockSearchOpenLibrary).toHaveBeenCalledOnce();
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      source: "OPEN_LIBRARY",
      openLibraryKey: "/works/OL893415W",
      inCatalog: false,
    });
  });

  it("never duplicates a book with the same ISBN-13 on ensureBookInCatalog", async () => {
    const existing = makeDbBook();
    mockFindUnique.mockImplementation(async ({ where }: { where: Record<string, string> }) => {
      if (where.isbn13 === "9788576573135") return existing;
      return null;
    });

    const first = await ensureBookInCatalog({
      source: "GOOGLE_BOOKS",
      googleBooksId: "gb-other-id",
      isbn13: "9788576573135",
      title: "Duna",
      authors: ["Frank Herbert"],
      categories: [],
    });

    const second = await ensureBookInCatalog({
      source: "OPEN_LIBRARY",
      openLibraryKey: "/works/OL1W",
      isbn13: "9788576573135",
      title: "Duna (Edição Bolso)",
      authors: ["Frank Herbert"],
      categories: [],
    });

    expect(first.id).toBe("book-1");
    expect(second.id).toBe("book-1");
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("recovers cleanly from a concurrent P2002 unique constraint race", async () => {
    const winner = makeDbBook({ id: "book-race" });
    let lookupCount = 0;

    mockFindUnique.mockImplementation(async ({ where }: { where: Record<string, string> }) => {
      if (where.isbn13 === "9788576573135") {
        lookupCount += 1;
        return lookupCount === 1 ? null : winner;
      }
      if (where.slug) return null;
      return null;
    });

    mockCreate.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
        code: "P2002",
        clientVersion: "6.19.3",
      }),
    );

    const result = await ensureBookInCatalog({
      source: "GOOGLE_BOOKS",
      googleBooksId: "gb-duna",
      isbn13: "9788576573135",
      title: "Duna",
      authors: ["Frank Herbert"],
      categories: [],
    });

    expect(result.id).toBe("book-race");
  });
});
