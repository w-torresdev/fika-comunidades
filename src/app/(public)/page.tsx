import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";
import { BookCover } from "@/components/ui/BookCover";
import { Badge } from "@/components/ui/Badge";

async function FeaturedClubs() {
  "use cache";
  const clubs = await db.club.findMany({
    where: { privacy: "PUBLIC" },
    take: 3,
    orderBy: { memberCount: "desc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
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
    <section className="mt-24 border-t border-border-warm pt-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Comunidades abertas
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
            Clubes <span className="italic">lendo agora</span>
          </h2>
        </div>
        <Link
          href="/explorar"
          prefetch={false}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-accent"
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
              className="group flex flex-col justify-between rounded-xl border border-border-warm bg-surface p-6 transition hover:-translate-y-0.5 hover:border-accent/40"
            >
              <div className="flex gap-4">
                {currentBook && (
                  <BookCover
                    title={currentBook.title}
                    coverUrl={currentBook.coverUrl}
                    author={currentBook.authors[0]}
                    size="sm"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="success" mono>
                      Público
                    </Badge>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                      {club.memberCount}{" "}
                      {club.memberCount === 1 ? "leitor" : "leitores"}
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-normal leading-snug text-foreground transition-colors group-hover:text-accent">
                    {club.name}
                  </h3>
                  {club.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                      {club.description}
                    </p>
                  )}
                </div>
              </div>

              {currentBook && (
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-warm pt-3.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      Leitura do mês
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {currentBook.title}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                    aria-hidden="true"
                  />
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

const PILLARS = [
  {
    index: "01",
    title: "Ritmo & Comunidade",
    description:
      "Clubes públicos, restritos ou entre amigos, com enquetes de escolha do mês e curadoria coletiva de leituras.",
  },
  {
    index: "02",
    title: "Encontros (Fikas)",
    description:
      "Agenda viva de conversas presenciais em cafés ou salas online, com confirmação de presença e pauta aberta.",
  },
  {
    index: "03",
    title: "Margens Protegidas",
    description:
      "Estante compartilhada onde os comentários acompanham exatamente a página em que você parou — sem spoilers.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      {/* Hero Editorial Assimétrica (7 / 5) */}
      <section className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Rede social de leitura compartilhada
          </p>
          <h1 className="mt-4 font-serif text-4xl font-normal tracking-tight text-foreground sm:text-6xl sm:leading-[1.06]">
            Um bom livro pede companhia — mas cada um lê no seu{" "}
            <span className="italic">próprio ritmo</span>.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            Crie ou participe de clubes de leitura, monte sua estante, acompanhe
            o progresso dos amigos e converse sobre cada capítulo sem medo de
            spoilers.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <AuthModalTrigger
              initialTab="register"
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-surface shadow-sm transition hover:bg-[#2a2623]"
            >
              Começar a ler
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </AuthModalTrigger>
            <Link
              href="/explorar"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-subtle/60"
            >
              Explorar clubes
            </Link>
          </div>

          <p className="mt-8 border-t border-border-warm pt-5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            Grátis para leitores · Trava automática de spoilers por página ·
            Agenda de encontros
          </p>
        </div>

        {/* Artefato Vivo de Clube */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-border-warm bg-surface p-6">
            <div className="flex items-start justify-between gap-3 border-b border-border-warm pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                  Clube em andamento
                </p>
                <h2 className="mt-1 font-serif text-xl font-normal text-foreground">
                  Clube da Esquina Literária
                </h2>
              </div>
              <Badge variant="accent" mono>
                QUI · 20H
              </Badge>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <BookCover
                title="Grande Sertão: Veredas"
                author="João Guimarães Rosa"
                coverUrl="https://covers.openlibrary.org/b/isbn/9788520923252-M.jpg"
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-base font-medium text-foreground">
                  Grande Sertão: Veredas
                </p>
                <p className="text-xs text-ink-muted">João Guimarães Rosa</p>
                <div className="mt-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                  <span>Progresso coletivo</span>
                  <span>MÉDIA PÁG. 420 / 680 · 62%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                  <div className="h-full w-[62%] rounded-full bg-accent" />
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-border-warm pt-4">
              <div className="rounded-lg bg-surface-subtle/60 p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  <span className="font-semibold text-foreground">
                    @alice_leitora
                  </span>
                  <span>ATÉ PÁG. 95</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  &ldquo;A travessia pelo Liso do Sussuarão muda completamente o
                  ritmo da narrativa.&rdquo;
                </p>
              </div>

              <div className="relative overflow-hidden rounded-lg border border-border-warm bg-background/70 p-3.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  <span className="font-semibold text-foreground">
                    @bruno_pag
                  </span>
                  <span className="text-accent">ATÉ PÁG. 210</span>
                </div>
                <p
                  aria-hidden="true"
                  className="mt-1.5 select-none text-sm leading-relaxed text-ink-muted blur-[4px]"
                >
                  Quando Diadorim revela o segredo perto do rio, tudo o que
                  Riobaldo sentia ganha outro sentido.
                </p>
                <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Spoiler protegido · Destrava na pág. 210</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Índice Editorial Numerado (01 - 03) */}
      <section className="mt-24 border-y border-border-warm">
        <div className="grid divide-y divide-border-warm md:grid-cols-3 md:divide-x md:divide-y-0">
          {PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="py-8 md:px-8 md:first:pl-0 md:last:pr-0"
            >
              <span className="font-mono text-xs uppercase tracking-wider text-accent">
                {pillar.index} /
              </span>
              <h2 className="mt-2 font-serif text-2xl font-normal text-foreground">
                {pillar.title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Vitrine de Clubes */}
      <Suspense
        fallback={
          <section className="mt-24 border-t border-border-warm pt-14">
            <div className="h-8 w-56 animate-pulse rounded bg-surface-subtle" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-48 animate-pulse rounded-xl border border-border-warm bg-surface"
                />
              ))}
            </div>
          </section>
        }
      >
        <FeaturedClubs />
      </Suspense>

      {/* Convite Final Editorial */}
      <section className="mt-24 rounded-xl border border-border-warm bg-surface-subtle/60 p-8 sm:p-12">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
              Ex-Libris Fika
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
              Pronto para abrir o{" "}
              <span className="italic">próximo capítulo</span>?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Monte sua estante em segundos, convide amigos para um clube ou
              descubra leituras acontecendo agora.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <AuthModalTrigger
              initialTab="register"
              className="inline-flex items-center gap-2 rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-surface transition hover:bg-[#2a2623]"
            >
              Criar conta grátis
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </AuthModalTrigger>
            <Link
              href="/explorar"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-subtle"
            >
              Explorar clubes
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
