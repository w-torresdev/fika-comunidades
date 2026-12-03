import { type Book, Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { slugify } from "@/lib/slug";
import { buildBookSlugBase, normalizeCandidate } from "./book.normalizer";
import type {
  BookSearchResultItem,
  ExternalBookCandidate,
} from "./book.types";
import { searchGoogleBooks } from "./providers/google-books.adapter";
import { searchOpenLibrary } from "./providers/open-library.adapter";

const EXTERNAL_CACHE_TTL_MS = 10 * 60_000;
const EXTERNAL_CACHE_MAX_ENTRIES = 200;

const externalSearchCache = new Map<
  string,
  { expiresAt: number; items: ExternalBookCandidate[] }
>();

export function clearExternalSearchCache(): void {
  externalSearchCache.clear();
}

function getCachedExternal(key: string): ExternalBookCandidate[] | null {
  const entry = externalSearchCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    externalSearchCache.delete(key);
    return null;
  }
  return entry.items;
}

function setCachedExternal(key: string, items: ExternalBookCandidate[]): void {
  if (externalSearchCache.size >= EXTERNAL_CACHE_MAX_ENTRIES) {
    const oldestKey = externalSearchCache.keys().next().value;
    if (oldestKey) externalSearchCache.delete(oldestKey);
  }
  externalSearchCache.set(key, {
    expiresAt: Date.now() + EXTERNAL_CACHE_TTL_MS,
    items,
  });
}

function mapBookToSearchItem(book: Book): BookSearchResultItem {
  return {
    id: book.id,
    slug: book.slug,
    inCatalog: true,
    source: book.source === "OPEN_LIBRARY" ? "OPEN_LIBRARY" : "GOOGLE_BOOKS",
    googleBooksId: book.googleBooksId ?? undefined,
    openLibraryKey: book.openLibraryKey ?? undefined,
    isbn13: book.isbn13 ?? undefined,
    isbn10: book.isbn10 ?? undefined,
    title: book.title,
    subtitle: book.subtitle ?? undefined,
    authors: book.authors,
    synopsis: book.synopsis ?? undefined,
    coverUrl: book.coverUrl ?? undefined,
    pageCount: book.pageCount ?? undefined,
    publishedYear: book.publishedYear ?? undefined,
    publisher: book.publisher ?? undefined,
    language: book.language ?? undefined,
    categories: book.categories,
  };
}

function hasStrongLocalMatch(
  localBooks: Book[],
  normalizedQuerySlug: string,
): boolean {
  if (!normalizedQuerySlug || localBooks.length === 0) return false;

  return localBooks.some((book) => {
    const titleSlug = slugify(book.title);
    if (titleSlug === normalizedQuerySlug || book.slug === normalizedQuerySlug) {
      return true;
    }
    if (
      normalizedQuerySlug.length >= 4 &&
      book.slug.startsWith(normalizedQuerySlug)
    ) {
      return true;
    }
    return false;
  });
}

/**
 * Searches the local PostgreSQL catalog first (title, subtitle, author slug, or ISBN).
 * Only queries external APIs (Google Books with automatic Open Library fallback)
 * when the book is not already present as a strong match or sufficient set locally.
 */
export async function searchBooksHybrid(
  rawQuery: string,
  limit = 10,
): Promise<BookSearchResultItem[]> {
  const query = rawQuery.trim();
  if (!query) return [];

  const cleanIsbn = query.replace(/[^0-9Xx]/g, "").toUpperCase();
  const isIsbnQuery =
    (cleanIsbn.length === 13 && /^\d{13}$/.test(cleanIsbn)) ||
    (cleanIsbn.length === 10 && /^[0-9]{9}[0-9X]$/.test(cleanIsbn));

  const tokens = query
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .slice(0, 6);

  const whereClause: Prisma.BookWhereInput = isIsbnQuery
    ? {
        OR: [{ isbn13: cleanIsbn }, { isbn10: cleanIsbn }],
      }
    : tokens.length > 0
      ? {
          AND: tokens.map((token) => {
            const tokenSlug = slugify(token);
            return {
              OR: [
                { title: { contains: token, mode: "insensitive" } },
                { subtitle: { contains: token, mode: "insensitive" } },
                ...(tokenSlug ? [{ slug: { contains: tokenSlug } }] : []),
              ],
            };
          }),
        }
      : {
          title: { contains: query, mode: "insensitive" },
        };

  const localBooks = await db.book.findMany({
    where: whereClause,
    orderBy: [{ ratingsCount: "desc" }, { title: "asc" }],
    take: limit,
  });

  const localItems = localBooks.map(mapBookToSearchItem);
  const querySlug = slugify(query);

  if (
    (isIsbnQuery && localItems.length > 0) ||
    localItems.length >= Math.min(limit, 5) ||
    hasStrongLocalMatch(localBooks, querySlug)
  ) {
    return localItems;
  }

  const cacheKey = `${query.toLowerCase()}::${limit}`;
  let externalCandidates = getCachedExternal(cacheKey);

  if (!externalCandidates) {
    try {
      externalCandidates = await searchGoogleBooks(query, limit);
    } catch {
      try {
        externalCandidates = await searchOpenLibrary(query, limit);
      } catch {
        externalCandidates = [];
      }
    }
    if (externalCandidates.length > 0) {
      setCachedExternal(cacheKey, externalCandidates);
    }
  }

  const seenIsbn13 = new Set(
    localItems.map((b) => b.isbn13).filter(Boolean) as string[],
  );
  const seenIsbn10 = new Set(
    localItems.map((b) => b.isbn10).filter(Boolean) as string[],
  );
  const seenGoogleIds = new Set(
    localItems.map((b) => b.googleBooksId).filter(Boolean) as string[],
  );
  const seenOpenLibKeys = new Set(
    localItems.map((b) => b.openLibraryKey).filter(Boolean) as string[],
  );
  const seenCanonicalSlugs = new Set(
    localItems.map((b) => buildBookSlugBase(b.title, b.authors)),
  );

  const merged: BookSearchResultItem[] = [...localItems];

  for (const candidate of externalCandidates) {
    if (merged.length >= limit) break;
    if (candidate.isbn13 && seenIsbn13.has(candidate.isbn13)) continue;
    if (candidate.isbn10 && seenIsbn10.has(candidate.isbn10)) continue;
    if (candidate.googleBooksId && seenGoogleIds.has(candidate.googleBooksId))
      continue;
    if (
      candidate.openLibraryKey &&
      seenOpenLibKeys.has(candidate.openLibraryKey)
    )
      continue;

    const canonicalSlug = buildBookSlugBase(candidate.title, candidate.authors);
    if (!candidate.isbn13 && seenCanonicalSlugs.has(canonicalSlug)) continue;

    if (candidate.isbn13) seenIsbn13.add(candidate.isbn13);
    if (candidate.isbn10) seenIsbn10.add(candidate.isbn10);
    if (candidate.googleBooksId) seenGoogleIds.add(candidate.googleBooksId);
    if (candidate.openLibraryKey) seenOpenLibKeys.add(candidate.openLibraryKey);
    seenCanonicalSlugs.add(canonicalSlug);

    merged.push({
      ...candidate,
      inCatalog: false,
    });
  }

  return merged;
}

async function findExistingCatalogBook(
  candidate: ExternalBookCandidate,
): Promise<Book | null> {
  if (candidate.isbn13) {
    const byIsbn13 = await db.book.findUnique({
      where: { isbn13: candidate.isbn13 },
    });
    if (byIsbn13) return byIsbn13;
  }

  if (candidate.googleBooksId) {
    const byGoogle = await db.book.findUnique({
      where: { googleBooksId: candidate.googleBooksId },
    });
    if (byGoogle) return byGoogle;
  }

  if (candidate.openLibraryKey) {
    const byOpenLib = await db.book.findUnique({
      where: { openLibraryKey: candidate.openLibraryKey },
    });
    if (byOpenLib) return byOpenLib;
  }

  if (candidate.isbn10) {
    const byIsbn10 = await db.book.findUnique({
      where: { isbn10: candidate.isbn10 },
    });
    if (byIsbn10) return byIsbn10;
  }

  return null;
}

/**
 * Generates a unique slug for a Book in PostgreSQL.
 * On collision, prefers the last 4 digits of ISBN-13 before numeric suffixes.
 */
async function generateUniqueBookSlug(
  title: string,
  authors: string[],
  isbn13?: string,
): Promise<string> {
  const base = buildBookSlugBase(title, authors);
  const baseExists = await db.book.findUnique({
    where: { slug: base },
    select: { id: true },
  });
  if (!baseExists) return base;

  if (isbn13 && isbn13.length >= 4) {
    const isbnCandidate = `${base}-${isbn13.slice(-4)}`;
    const isbnExists = await db.book.findUnique({
      where: { slug: isbnCandidate },
      select: { id: true },
    });
    if (!isbnExists) return isbnCandidate;
  }

  let suffix = 2;
  while (true) {
    const candidate = `${base}-${suffix}`;
    const existing = await db.book.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
    suffix += 1;
  }
}

/**
 * Ensures an external book candidate exists in the local PostgreSQL catalog,
 * deduplicating strictly by isbn13 -> googleBooksId -> openLibraryKey -> isbn10
 * and handling concurrent inserts safely.
 */
export async function ensureBookInCatalog(
  rawCandidate: ExternalBookCandidate,
): Promise<Book> {
  const candidate = normalizeCandidate(rawCandidate);

  const existing = await findExistingCatalogBook(candidate);
  if (existing) return existing;

  const slug = await generateUniqueBookSlug(
    candidate.title,
    candidate.authors,
    candidate.isbn13,
  );

  try {
    return await db.book.create({
      data: {
        slug,
        isbn13: candidate.isbn13 ?? null,
        isbn10: candidate.isbn10 ?? null,
        googleBooksId: candidate.googleBooksId ?? null,
        openLibraryKey: candidate.openLibraryKey ?? null,
        title: candidate.title,
        subtitle: candidate.subtitle ?? null,
        authors: candidate.authors,
        synopsis: candidate.synopsis ?? null,
        coverUrl: candidate.coverUrl ?? null,
        pageCount: candidate.pageCount ?? null,
        publishedYear: candidate.publishedYear ?? null,
        publisher: candidate.publisher ?? null,
        language: candidate.language ?? "pt",
        categories: candidate.categories,
        source: candidate.source,
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const winner = await findExistingCatalogBook(candidate);
      if (winner) return winner;
      const bySlug = await db.book.findUnique({ where: { slug } });
      if (bySlug) return bySlug;
    }
    throw err;
  }
}
