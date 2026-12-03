import {
  extractIsbns,
  normalizeCandidate,
  parsePublishedYear,
} from "../book.normalizer";
import type { ExternalBookCandidate } from "../book.types";

const OPEN_LIBRARY_SEARCH_URL = "https://openlibrary.org/search.json";
const TIMEOUT_MS = 4000;

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  subtitle?: string;
  author_name?: string[];
  isbn?: string[];
  cover_i?: number;
  number_of_pages_median?: number;
  first_publish_year?: number;
  publisher?: string[];
  language?: string[];
  subject?: string[];
}

interface OpenLibraryResponse {
  docs?: OpenLibraryDoc[];
}

/**
 * Searches Open Library API as an automatic fallback when Google Books fails or times out.
 */
export async function searchOpenLibrary(
  query: string,
  limit = 10
): Promise<ExternalBookCandidate[]> {
  const url = new URL(OPEN_LIBRARY_SEARCH_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("limit", String(Math.min(Math.max(limit, 1), 20)));
  url.searchParams.set(
    "fields",
    "key,title,subtitle,author_name,isbn,cover_i,number_of_pages_median,first_publish_year,publisher,language,subject"
  );

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      Accept: "application/json",
    },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`Open Library API returned ${response.status}`);
  }

  const data = (await response.json()) as OpenLibraryResponse;
  const docs = data.docs ?? [];

  const results: ExternalBookCandidate[] = [];
  for (const doc of docs) {
    if (!doc.key || !doc.title) continue;

    const { isbn13, isbn10 } = extractIsbns(doc.isbn);
    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : undefined;

    results.push(
      normalizeCandidate({
        source: "OPEN_LIBRARY",
        openLibraryKey: doc.key,
        isbn13,
        isbn10,
        title: doc.title,
        subtitle: doc.subtitle,
        authors: doc.author_name ?? [],
        coverUrl,
        pageCount:
          typeof doc.number_of_pages_median === "number" &&
          doc.number_of_pages_median > 0
            ? doc.number_of_pages_median
            : undefined,
        publishedYear: parsePublishedYear(doc.first_publish_year),
        publisher: doc.publisher?.[0],
        language: doc.language?.[0],
        categories: (doc.subject ?? []).slice(0, 5),
      })
    );
  }

  return results;
}
