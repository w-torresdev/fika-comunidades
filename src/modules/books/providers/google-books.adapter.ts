import {
  extractIsbns,
  normalizeCandidate,
  parsePublishedYear,
} from "../book.normalizer";
import type { ExternalBookCandidate } from "../book.types";

const GOOGLE_BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes";
const TIMEOUT_MS = 3000;

interface GoogleBooksVolume {
  id?: string;
  volumeInfo?: {
    title?: string;
    subtitle?: string;
    authors?: string[];
    description?: string;
    publisher?: string;
    publishedDate?: string;
    pageCount?: number;
    language?: string;
    categories?: string[];
    industryIdentifiers?: Array<{ type?: string; identifier?: string }>;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface GoogleBooksResponse {
  items?: GoogleBooksVolume[];
}

/**
 * Searches Google Books API with a strict 3s timeout.
 * Throws on network/timeout/non-2xx errors so callers can fall back to Open Library.
 */
export async function searchGoogleBooks(
  query: string,
  limit = 10
): Promise<ExternalBookCandidate[]> {
  const url = new URL(GOOGLE_BOOKS_API_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("maxResults", String(Math.min(Math.max(limit, 1), 20)));
  url.searchParams.set("printType", "books");

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    url.searchParams.set("key", apiKey);
  }

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Google Books API returned ${response.status}`);
  }

  const data = (await response.json()) as GoogleBooksResponse;
  const items = data.items ?? [];

  const results: ExternalBookCandidate[] = [];
  for (const item of items) {
    const info = item.volumeInfo;
    if (!item.id || !info?.title) continue;

    const { isbn13, isbn10 } = extractIsbns(info.industryIdentifiers);
    const coverUrl =
      info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail;

    results.push(
      normalizeCandidate({
        source: "GOOGLE_BOOKS",
        googleBooksId: item.id,
        isbn13,
        isbn10,
        title: info.title,
        subtitle: info.subtitle,
        authors: info.authors ?? [],
        synopsis: info.description,
        coverUrl,
        pageCount:
          typeof info.pageCount === "number" && info.pageCount > 0
            ? info.pageCount
            : undefined,
        publishedYear: parsePublishedYear(info.publishedDate),
        publisher: info.publisher,
        language: info.language,
        categories: info.categories ?? [],
      })
    );
  }

  return results;
}
