import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";
import { Avatar } from "@/components/ui/Avatar";
import { BookCover } from "@/components/ui/BookCover";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { PageCard } from "@/components/ui/PageCard";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { DropCap } from "@/components/ui/DropCap";
import { Footnote } from "@/components/ui/Footnote";
import { Highlight } from "@/components/ui/Highlight";
import { MarginNote } from "@/components/ui/MarginNote";
import { MarginRule } from "@/components/ui/MarginRule";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { SpoilerVeil } from "@/components/ui/SpoilerVeil";

async function FeaturedClubs() {
  "use cache";
  cacheTag(CACHE_TAGS.exploreClubs);
  cacheLife("minutes");
  const clubs = await db.club.findMany({
    where: { privacy: { in: ["PUBLIC", "RESTRICTED"] }, deletedAt: null },
    take: 3,
    orderBy: { memberCount: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      avatarUrl: true,
      privacy: true,
      memberCount: true,
      books: {
        where: { status: "CURRENT" },
        take: 1,
        select: {
          book: {
            select: { title: true, authors: true, coverUrl: true },
          },
        },
      },
    },
  });

  if (clubs.length === 0) {
    return null;
  }

  return (
    <section className="mt-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <ChapterLabel>Capítulo III — comunidades abertas</ChapterLabel>
          <h2 className="mt-1 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
            Clubes <span className="italic">lendo agora</span>
          </h2>
        </div>
        <Link
          href="/explorar"
          prefetch={false}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
        >
          Ver todos os clubes
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clubs.map((club) => {
          const currentBook = club.books[0]?.book;
          return (
            <Link
              key={club.id}
              href={`/c/${club.slug}`}
              prefetch={false}
              className="group block focus-visible:outline-none"
            >
              <PageCard
                as="article"
                dogEar
                stack
                className="flex h-full flex-col justify-between transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ink"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <Avatar
                      src={club.avatarUrl}
                      alt={club.name}
                      fallback={club.name}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <Badge
                        variant={
                          club.privacy === "RESTRICTED" ? "default" : "ink"
                        }
                      >
                        {club.privacy === "RESTRICTED"
                          ? "Restrito · aprovação"
                          : "Público"}
                      </Badge>
                      <h3 className="mt-2 font-serif text-xl font-normal leading-snug transition-colors group-hover:text-ink">
                        {club.name}
                      </h3>
                    </div>
                  </div>

                  {club.description && (
                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                      {club.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-rule pt-3.5">
                  {currentBook ? (
                    <BookCover
                      title={currentBook.title}
                      coverUrl={currentBook.coverUrl}
                      author={currentBook.authors[0]}
                      size="xs"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-[60px] w-10 shrink-0 items-center justify-center rounded-l-[2px] rounded-r-[6px] border border-dashed border-rule bg-paper/60 font-serif text-xs italic text-ink-faint"
                    >
                      —
                    </div>
                  )}
                  <Footnote className="min-w-0 flex-1">
                    {currentBook ? (
                      <>
                        lendo{" "}
                        <em className="not-italic text-ink-strong">
                          {currentBook.title}
                        </em>{" "}
                        ·{" "}
                      </>
                    ) : (
                      <>escolhendo próxima leitura · </>
                    )}
                    <span className="tabular-nums">{club.memberCount}</span>{" "}
                    {club.memberCount === 1 ? "leitor" : "leitores"}
                  </Footnote>
                </div>
              </PageCard>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const PILLARS = [
  {
    numeral: "I",
    title: "Ritmo & comunidade",
    description:
      "Clubes públicos, restritos ou entre amigos, com escolha do livro do mês e curadoria coletiva de leituras.",
  },
  {
    numeral: "II",
    title: "Encontros — as Fikas",
    description:
      "Agenda viva de conversas presenciais em cafés ou salas online, com confirmação de presença e pauta aberta.",
  },
  {
    numeral: "III",
    title: "Margens protegidas",
    description:
      "Os comentários acompanham exatamente a página em que você parou. O que vem depois fica guardado.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <MarginRule>
        {/* Abertura */}
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-7">
            <MarginNote className="absolute -left-[5.5rem] top-24 w-16 max-sm:hidden">
              leia isto!
            </MarginNote>
            <ChapterLabel>Capítulo I — onde tudo começa</ChapterLabel>
            <h1 className="mt-4 font-serif text-4xl font-normal tracking-tight sm:text-6xl sm:leading-[1.06]">
              Um bom livro pede companhia.{" "}
              <Highlight>Cada um no seu ritmo.</Highlight>
            </h1>
            <DropCap className="mt-6 max-w-xl font-serif text-lg leading-relaxed text-ink-soft sm:text-xl">
              Crie ou participe de clubes de leitura, monte sua estante,
              acompanhe o progresso dos amigos e converse sobre cada capítulo na
              margem, sem medo de spoilers.
            </DropCap>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <AuthModalTrigger
                initialTab="register"
                className={buttonClasses("primary", "lg")}
              >
                Começar a ler
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </AuthModalTrigger>
              <Link
                href="/explorar"
                prefetch={false}
                className={buttonClasses("outline", "lg")}
              >
                Explorar clubes
              </Link>
            </div>

            <Footnote className="mt-8 border-t border-rule pt-4">
              grátis para leitores · trava de spoiler por página · agenda de
              encontros
            </Footnote>
          </div>

          {/* Folha de um clube em andamento */}
          <div className="relative lg:col-span-5">
            <MarginNote
              arrow="down-left"
              className="absolute -top-10 right-2 max-sm:hidden"
            >
              sem spoilers, prometo
            </MarginNote>
            <PageCard stack dogEar className="mt-6 lg:mt-0">
              <div className="flex items-start justify-between gap-3 border-b border-rule pb-4">
                <div>
                  <ChapterLabel>Clube em andamento</ChapterLabel>
                  <h2 className="mt-0.5 font-serif text-xl font-normal">
                    Clube da Esquina Literária
                  </h2>
                </div>
                <Badge variant="margin">qui · 20h</Badge>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <BookCover
                  title="Grande Sertão: Veredas"
                  author="João Guimarães Rosa"
                  coverUrl="https://covers.openlibrary.org/b/isbn/9788520923252-M.jpg"
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-base font-medium">
                    Grande Sertão: Veredas
                  </p>
                  <p className="text-xs text-ink-soft">João Guimarães Rosa</p>
                  <ReadingProgress
                    current={420}
                    total={680}
                    label="Progresso médio do clube"
                    className="mt-4"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-rule pt-4">
                <div className="border-l-2 border-ink/30 pl-3.5">
                  <Footnote>@alice_leitora · até a p. 95</Footnote>
                  <p className="mt-1 font-serif text-[15px] leading-relaxed text-ink-soft">
                    &ldquo;A travessia pelo Liso do Sussuarão muda completamente
                    o ritmo da narrativa.&rdquo;
                  </p>
                </div>
                <div>
                  <Footnote n={2}>@bruno_pag · até a p. 210</Footnote>
                  <SpoilerVeil page={210} className="mt-1.5" />
                </div>
              </div>
            </PageCard>
          </div>
        </section>

        {/* Índice */}
        <section className="mt-24 border-y border-rule">
          <ChapterLabel className="pt-6">Capítulo II — sumário</ChapterLabel>
          <ol className="grid divide-y divide-rule md:grid-cols-3 md:divide-x md:divide-y-0">
            {PILLARS.map((pillar) => (
              <li
                key={pillar.numeral}
                className="py-8 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <span className="font-serif text-2xl italic text-margin">
                  {pillar.numeral}.
                </span>
                <h2 className="mt-1 font-serif text-2xl font-normal">
                  {pillar.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                  {pillar.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <Suspense
          fallback={
            <section className="mt-20">
              <div className="h-8 w-56 animate-pulse bg-paper-shade" />
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-48 animate-pulse border border-rule bg-paper-raised"
                  />
                ))}
              </div>
            </section>
          }
        >
          <FeaturedClubs />
        </Suspense>

        {/* Convite final */}
        <PageCard as="section" stack padding="lg" className="mt-24 sm:p-12">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <ChapterLabel>Epílogo</ChapterLabel>
              <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
                Pronto para abrir o{" "}
                <span className="italic">próximo capítulo</span>?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                Monte sua estante em segundos, convide amigos para um clube ou
                descubra leituras acontecendo agora.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <AuthModalTrigger
                initialTab="register"
                className={buttonClasses("primary", "lg")}
              >
                Criar conta grátis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </AuthModalTrigger>
              <Link
                href="/explorar"
                prefetch={false}
                className={buttonClasses("outline", "lg")}
              >
                Explorar clubes
              </Link>
            </div>
          </div>
        </PageCard>
      </MarginRule>
    </main>
  );
}
