export interface ExternalBookCandidate {
  source: "GOOGLE_BOOKS" | "OPEN_LIBRARY";
  googleBooksId?: string;
  openLibraryKey?: string;
  isbn13?: string;
  isbn10?: string;
  title: string;
  subtitle?: string;
  authors: string[];
  synopsis?: string;
  coverUrl?: string;
  pageCount?: number;
  publishedYear?: number;
  publisher?: string;
  language?: string;
  categories: string[];
}

export interface BookSearchResultItem extends ExternalBookCandidate {
  /** Present when the book is already cached in the local PostgreSQL catalog. */
  id?: string;
  slug?: string;
  inCatalog: boolean;
}
