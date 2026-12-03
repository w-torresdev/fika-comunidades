import { describe, expect, it } from "vitest";
import {
  buildBookSlugBase,
  extractIsbns,
  normalizeCoverUrl,
  parsePublishedYear,
  sanitizeSynopsis,
} from "./book.normalizer";

describe("book.normalizer", () => {
  it("normalizes http cover URLs to https, strips edge=curl, and rejects untrusted hosts", () => {
    expect(
      normalizeCoverUrl(
        "http://books.google.com/books/content?id=123&printsec=frontcover&edge=curl",
      ),
    ).toBe("https://books.google.com/books/content?id=123&printsec=frontcover");
    expect(
      normalizeCoverUrl("https://covers.openlibrary.org/b/id/999-M.jpg"),
    ).toBe("https://covers.openlibrary.org/b/id/999-M.jpg");
    expect(normalizeCoverUrl("https://evil.example.com/track.png")).toBeUndefined();
    expect(normalizeCoverUrl("  ")).toBeUndefined();
    expect(normalizeCoverUrl(null)).toBeUndefined();
  });

  it("strips HTML tags and entities from synopsis", () => {
    expect(
      sanitizeSynopsis("<p>Em <b>Arrakis</b>,<br/>a água é vida.</p><p>Fim &amp; início.</p>"),
    ).toBe("Em Arrakis,\na água é vida.\n\nFim & início.");
  });

  it("extracts isbn13 and isbn10 from Google Books identifiers or raw strings", () => {
    expect(
      extractIsbns([
        { type: "ISBN_10", identifier: "0441172717" },
        { type: "ISBN_13", identifier: "978-0441172719" },
      ]),
    ).toEqual({
      isbn10: "0441172717",
      isbn13: "9780441172719",
    });

    expect(extractIsbns(["9788576573135", "857657313X"])).toEqual({
      isbn13: "9788576573135",
      isbn10: "857657313X",
    });
  });

  it("parses 4-digit publication year", () => {
    expect(parsePublishedYear("2021-05-01")).toBe(2021);
    expect(parsePublishedYear(1965)).toBe(1965);
    expect(parsePublishedYear("unknown")).toBeUndefined();
  });

  it("builds canonical book slug base", () => {
    expect(buildBookSlugBase("Duna", ["Frank Herbert"])).toBe(
      "duna-frank-herbert",
    );
    expect(buildBookSlugBase("Dom Casmurro", [])).toBe("dom-casmurro");
  });
});
