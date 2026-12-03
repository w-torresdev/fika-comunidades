import { slugify } from "@/lib/slug";
import type { ExternalBookCandidate } from "./book.types";

const ALLOWED_COVER_HOSTS = new Set([
  "books.google.com",
  "books.googleusercontent.com",
  "lh3.googleusercontent.com",
  "covers.openlibrary.org",
]);

/**
 * Normalizes a book cover URL to HTTPS, strips Google Books curl edge artifacts,
 * and validates that the host belongs to a known catalog provider.
 */
export function normalizeCoverUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  let normalized = trimmed.replace(/^http:\/\//i, "https://");
  if (normalized.includes("books.google.com")) {
    normalized = normalized.replace(/&edge=curl/gi, "");
  }

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "https:") return undefined;
    if (!ALLOWED_COVER_HOSTS.has(parsed.hostname)) return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

/**
 * Strips inline HTML tags returned by providers such as Google Books descriptions.
 */
export function sanitizeSynopsis(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(p|div|li)\s*>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned || undefined;
}

/**
 * Extracts clean ISBN-13 and ISBN-10 from Google Books industryIdentifiers
 * or a flat list of ISBN strings (e.g. from Open Library).
 */
export function extractIsbns(
  identifiers?: Array<{ type?: string; identifier?: string }> | string[],
): { isbn13?: string; isbn10?: string } {
  if (!identifiers || identifiers.length === 0) {
    return {};
  }

  let isbn13: string | undefined;
  let isbn10: string | undefined;

  for (const item of identifiers) {
    const raw = typeof item === "string" ? item : item.identifier;
    if (!raw) continue;
    const clean = raw.replace(/[^0-9Xx]/g, "").toUpperCase();

    if (clean.length === 13 && /^\d{13}$/.test(clean) && !isbn13) {
      isbn13 = clean;
    } else if (
      clean.length === 10 &&
      /^[0-9]{9}[0-9X]$/.test(clean) &&
      !isbn10
    ) {
      isbn10 = clean;
    }
  }

  return { isbn13, isbn10 };
}

/**
 * Parses a 4-digit publication year from a date string or number.
 */
export function parsePublishedYear(
  raw?: string | number | null,
): number | undefined {
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw === "number") {
    return Number.isInteger(raw) && raw >= 1000 && raw <= 9999
      ? raw
      : undefined;
  }
  const match = raw.match(/\b(\d{4})\b/);
  if (!match) return undefined;
  const year = Number.parseInt(match[1], 10);
  return year >= 1000 && year <= 9999 ? year : undefined;
}

/**
 * Builds the canonical base slug for a book from its title and primary author.
 */
export function buildBookSlugBase(title: string, authors: string[]): string {
  const primaryAuthor = authors[0]?.trim();
  const raw = primaryAuthor ? `${title} ${primaryAuthor}` : title;
  const base = slugify(raw).slice(0, 90).replace(/-+$/, "");
  return base || "livro";
}

/**
 * Normalizes an external book candidate's fields.
 */
export function normalizeCandidate(
  candidate: ExternalBookCandidate,
): ExternalBookCandidate {
  const authors = candidate.authors
    .map((a) => a.trim())
    .filter((a) => a.length > 0)
    .slice(0, 10);

  return {
    ...candidate,
    title: candidate.title.trim(),
    subtitle: candidate.subtitle?.trim() || undefined,
    authors: authors.length > 0 ? authors : ["Autor desconhecido"],
    synopsis: sanitizeSynopsis(candidate.synopsis),
    coverUrl: normalizeCoverUrl(candidate.coverUrl),
    publisher: candidate.publisher?.trim() || undefined,
    language: candidate.language?.trim().toLowerCase().slice(0, 10) || "pt",
    categories: candidate.categories
      .map((c) => c.trim())
      .filter(Boolean)
      .slice(0, 10),
  };
}
