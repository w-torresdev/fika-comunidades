import { describe, expect, it } from "vitest";
import { buildBookSlug, slugify } from "./slug";

describe("slugify", () => {
  it("normalizes accents, spaces and special characters", () => {
    expect(slugify("Clube de Ficção Científica!")).toBe(
      "clube-de-ficcao-cientifica"
    );
  });

  it("trims leading and trailing hyphens", () => {
    expect(slugify("  ---Café & Livros---  ")).toBe("cafe-livros");
  });
});

describe("buildBookSlug", () => {
  it("combines title and primary author", () => {
    expect(buildBookSlug("Duna", "Frank Herbert")).toBe("duna-frank-herbert");
  });

  it("falls back to 'livro' when input has no alphanumeric chars", () => {
    expect(buildBookSlug("!!!")).toBe("livro");
  });
});
