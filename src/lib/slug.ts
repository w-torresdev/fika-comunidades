/**
 * Converte texto livre em slug URL-safe (minúsculo, sem acentos, kebab-case).
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Gera slug canônico para livros combinando título e autor principal.
 */
export function buildBookSlug(title: string, primaryAuthor?: string): string {
  const base = primaryAuthor ? `${title} ${primaryAuthor}` : title;
  return slugify(base) || "livro";
}
