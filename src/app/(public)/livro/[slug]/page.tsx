import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookShelfControlServer } from "@/components/books/BookShelfControlServer";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { DropCap } from "@/components/ui/DropCap";
import { Footnote } from "@/components/ui/Footnote";
import { MarginNote } from "@/components/ui/MarginNote";
import { MarginRule } from "@/components/ui/MarginRule";
import { PageCard } from "@/components/ui/PageCard";
import { getPublicBookBySlug } from "@/modules/books/book.queries";

interface BookPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getPublicBookBySlug(slug);

  if (!book) {
    return { title: "Livro não encontrado | Fika" };
  }

  const description =
    book.synopsis?.slice(0, 160) ??
    `Acompanhe leituras, progresso sem spoilers e clubes lendo ${book.title} no Fika.`;

  return {
    title: `${book.title} — ${book.authors.join(", ")} | Fika`,
    description,
    alternates: {
      canonical: `/livro/${slug}`,
    },
    openGraph: {
      title: `${book.title} — ${book.authors.join(", ")}`,
      description,
      type: "book",
      ...(book.coverUrl ? { images: [{ url: book.coverUrl }] } : {}),
    },
  };
}

export default function BookPage({ params }: BookPageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="h-96 animate-pulse border border-rule bg-paper-raised" />
        </main>
      }
    >
      <BookPageContent params={params} />
    </Suspense>
  );
}

async function BookPageContent({ params }: BookPageProps) {
  const { slug } = await params;
  const book = await getPublicBookBySlug(slug);

  if (!book) {
    notFound();
  }

  const synopsisParagraphs = book.synopsis
    ? book.synopsis
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: book.authors.map((name) => ({ "@type": "Person", name })),
    ...(book.isbn13 ? { isbn: book.isbn13 } : {}),
    ...(book.pageCount ? { numberOfPages: book.pageCount } : {}),
    ...(book.publisher
      ? { publisher: { "@type": "Organization", name: book.publisher } }
      : {}),
    ...(book.coverUrl ? { image: book.coverUrl } : {}),
    ...(book.ratingsCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(book.averageRating.toFixed(1)),
            reviewCount: book.ratingsCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <MarginRule>
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Coluna Lateral: Capa + Ficha catalográfica */}
          <aside className="lg:col-span-4">
            <PageCard padding="md" stack className="relative">
              <MarginNote
                arrow="down-left"
                className="absolute -top-9 right-4"
              >
                ficha da edição
              </MarginNote>

              <div className="flex flex-col items-center sm:items-start">
                <BookCover
                  title={book.title}
                  coverUrl={book.coverUrl}
                  author={book.authors[0]}
                  size="lg"
                  priority
                />

                {book.ratingsCount > 0 && (
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-serif text-2xl text-ink-strong tabular-nums">
                      {book.averageRating.toFixed(1)}
                    </span>
                    <span className="font-serif text-sm italic text-ink-faint">
                      de 5 ({book.ratingsCount}{" "}
                      {book.ratingsCount === 1 ? "avaliação" : "avaliações"})
                    </span>
                  </div>
                )}

                <dl className="mt-6 w-full space-y-2.5 border-t border-rule pt-4 text-xs">
                  {book.pageCount && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-faint">Páginas</dt>
                      <dd className="font-medium tabular-nums text-ink-strong">
                        {book.pageCount}
                      </dd>
                    </div>
                  )}
                  {book.publishedYear && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-faint">Publicação</dt>
                      <dd className="font-medium tabular-nums text-ink-strong">
                        {book.publishedYear}
                      </dd>
                    </div>
                  )}
                  {book.publisher && (
                    <div className="flex justify-between gap-3">
                      <dt className="shrink-0 text-ink-faint">Editora</dt>
                      <dd className="truncate font-medium text-ink-strong">
                        {book.publisher}
                      </dd>
                    </div>
                  )}
                  {book.isbn13 && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-faint">ISBN-13</dt>
                      <dd className="font-medium tabular-nums text-ink-strong">
                        {book.isbn13}
                      </dd>
                    </div>
                  )}
                  {book.language && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-faint">Idioma</dt>
                      <dd className="font-medium uppercase text-ink-strong">
                        {book.language}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </PageCard>
          </aside>

          {/* Coluna Principal: Cabeçalho, Marcador de Leitura, Sinopse, Clubes e Resenhas */}
          <div className="min-w-0 space-y-10 lg:col-span-8">
            <header className="border-b border-rule pb-6">
              <ChapterLabel>Catálogo literário</ChapterLabel>
              <h1 className="mt-1 font-serif text-3xl font-normal leading-tight tracking-tight text-ink-strong sm:text-4xl">
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="mt-1.5 font-serif text-lg italic text-ink-soft">
                  {book.subtitle}
                </p>
              )}
              <p className="mt-3 text-sm text-ink-soft">
                por{" "}
                <span className="font-semibold text-ink-strong">
                  {book.authors.join(", ")}
                </span>
              </p>
              {book.categories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {book.categories.slice(0, 5).map((cat) => (
                    <Badge key={cat} variant="default">
                      {cat}
                    </Badge>
                  ))}
                </div>
              )}
            </header>

            {/* Controle de estante e fitilho marcador via Suspense */}
            <Suspense
              fallback={
                <div className="h-44 animate-pulse border border-rule bg-paper-raised" />
              }
            >
              <BookShelfControlServer
                bookId={book.id}
                totalPages={book.pageCount}
              />
            </Suspense>

            {/* Sinopse */}
            {synopsisParagraphs.length > 0 && (
              <section>
                <ChapterLabel>Sinopse</ChapterLabel>
                <div className="mt-3 space-y-4 font-serif text-base leading-relaxed text-ink-strong/90">
                  {synopsisParagraphs.map((paragraph, idx) =>
                    idx === 0 && paragraph.length >= 120 ? (
                      <DropCap key={idx}>{paragraph}</DropCap>
                    ) : (
                      <p key={idx} className="whitespace-pre-line">
                        {paragraph}
                      </p>
                    ),
                  )}
                </div>
              </section>
            )}

            {/* Clubes lendo este livro */}
            <section className="border-t border-rule pt-8">
              <div className="flex items-end justify-between border-b border-rule pb-3">
                <div>
                  <ChapterLabel>Leitura coletiva</ChapterLabel>
                  <h2 className="font-serif text-2xl font-normal text-ink-strong">
                    Clubes lendo este livro
                  </h2>
                </div>
                <span className="font-serif text-[14px] italic text-ink-faint tabular-nums">
                  {book.clubBooks.length}
                </span>
              </div>

              {book.clubBooks.length === 0 ? (
                <p className="mt-4 text-sm text-ink-soft">
                  Nenhum clube público ou restrito está lendo este livro no
                  momento.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {book.clubBooks.map(({ club }) => (
                    <Link
                      key={club.id}
                      href={`/c/${club.slug}`}
                      prefetch={false}
                      className="group block focus-visible:outline-none"
                    >
                      <PageCard
                        as="article"
                        padding="sm"
                        dogEar
                        stack
                        className="flex h-full flex-col justify-between transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ink"
                      >
                        <div>
                          <div className="flex items-start gap-3">
                            <Avatar
                              src={club.avatarUrl}
                              alt={club.name}
                              fallback={club.name}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <Badge
                                variant={
                                  club.privacy === "RESTRICTED"
                                    ? "default"
                                    : "ink"
                                }
                              >
                                {club.privacy === "RESTRICTED"
                                  ? "Requer aprovação"
                                  : "Público"}
                              </Badge>
                              <h3 className="mt-1.5 font-serif text-lg font-normal leading-snug text-ink-strong transition-colors group-hover:text-ink">
                                {club.name}
                              </h3>
                            </div>
                          </div>
                          {club.description && (
                            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                              {club.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 border-t border-rule pt-2.5">
                          <Footnote>
                            {club.memberCount}{" "}
                            {club.memberCount === 1 ? "leitor" : "leitores"}
                          </Footnote>
                        </div>
                      </PageCard>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Resenhas públicas */}
            <section className="border-t border-rule pt-8">
              <div className="flex items-end justify-between border-b border-rule pb-3">
                <div>
                  <ChapterLabel>Notas de leitura</ChapterLabel>
                  <h2 className="font-serif text-2xl font-normal text-ink-strong">
                    Resenhas da comunidade
                  </h2>
                </div>
                <span className="font-serif text-[14px] italic text-ink-faint tabular-nums">
                  {book.reviews.length}
                </span>
              </div>

              {book.reviews.length === 0 ? (
                <p className="mt-4 text-sm text-ink-soft">
                  Ainda não há resenhas públicas para este livro.
                </p>
              ) : (
                <ul className="mt-5 space-y-4">
                  {book.reviews.map((review) => (
                    <li key={review.id}>
                      <PageCard as="article" padding="md">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              src={review.user.image}
                              alt={
                                review.user.name ?? `@${review.user.username}`
                              }
                              fallback={
                                review.user.name ??
                                review.user.username ??
                                "L"
                              }
                              size="sm"
                            />
                            {review.user.username ? (
                              <Link
                                href={`/u/${review.user.username}`}
                                className="text-xs font-semibold text-ink-strong hover:text-ink"
                              >
                                {review.user.name ?? `@${review.user.username}`}
                              </Link>
                            ) : (
                              <span className="text-xs font-semibold text-ink-strong">
                                {review.user.name ?? "Leitor"}
                              </span>
                            )}
                          </div>
                          <Badge variant="highlight">
                            Nota {review.rating}/5
                          </Badge>
                        </div>
                        {review.title && (
                          <h3 className="mt-3 font-serif text-lg font-normal text-ink-strong">
                            {review.title}
                          </h3>
                        )}
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                          {review.content}
                        </p>
                      </PageCard>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </MarginRule>
    </main>
  );
}
