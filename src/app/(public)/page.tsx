import { Suspense } from "react";
import Link from "next/link";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Coffee,
  Lock,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { db } from "@/lib/db";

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
    <section className="mt-24">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Comunidades abertas
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Clubes lendo agora
          </h2>
        </div>
        <Link
          href="/explorar"
          prefetch={false}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-900 transition hover:text-amber-700"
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
              className="group flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                    <Users className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                    {club.memberCount} {club.memberCount === 1 ? "membro" : "membros"}
                  </span>
                  <span className="text-xs font-medium text-emerald-700">Público</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-stone-900 group-hover:text-amber-900">
                  {club.name}
                </h3>
                {club.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                    {club.description}
                  </p>
                )}
              </div>

              {currentBook && (
                <div className="mt-5 flex items-center gap-3.5 border-t border-border-warm/70 pt-4">
                  {currentBook.coverUrl ? (
                    <img
                      src={currentBook.coverUrl}
                      alt={`Capa de ${currentBook.title}`}
                      className="h-14 w-10 shrink-0 rounded-md border border-border-warm object-cover shadow-xs"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-md border border-border-warm bg-stone-100 text-stone-400">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                      Leitura atual
                    </p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                      {currentBook.title}
                    </p>
                    {currentBook.authors.length > 0 && (
                      <p className="truncate text-xs text-stone-500">
                        {currentBook.authors[0]}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      {/* Hero */}
      <section className="grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Um café, um bom livro e papo no seu ritmo.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Crie ou participe de clubes de leitura, monte sua estante, acompanhe
            o progresso dos amigos e converse sobre cada capítulo — sem spoilers.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <AuthModalTrigger
              initialTab="register"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-[#7c2d12]"
            >
              Criar conta
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </AuthModalTrigger>
            <Link
              href="/explorar"
              prefetch={false}
              className="inline-flex items-center gap-2 rounded-xl border border-border-warm bg-surface px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-stone-50"
            >
              Ver clubes
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-accent" aria-hidden="true" />
              Clubes públicos, restritos ou privados
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-accent-warm" aria-hidden="true" />
              Fikas online e presenciais
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Trava automática por página
            </span>
          </div>
        </div>

        {/* Visual preview card: Live Reading Club Mockup */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-border-warm bg-surface p-6 shadow-sm">
            {/* Club Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-warm/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    <Coffee className="h-3 w-3" aria-hidden="true" />
                    Clube ativo
                  </span>
                  <span className="text-xs font-medium text-stone-500">
                    Fika de quinta às 20h
                  </span>
                </div>
                <p className="mt-1.5 font-serif text-lg font-bold text-foreground">
                  Clube Café &amp; Ficção
                </p>
              </div>

              <div className="flex items-center -space-x-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-amber-100 text-xs font-semibold text-accent">
                  AL
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-stone-200 text-xs font-semibold text-stone-700">
                  BS
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-emerald-100 text-xs font-semibold text-emerald-800">
                  CM
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-surface bg-stone-100 text-[11px] font-medium text-stone-600">
                  +14
                </span>
              </div>
            </div>

            {/* Book of the month + collective progress */}
            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-border-warm/80 bg-[#faf8f5] p-3.5">
              <img
                src="https://covers.openlibrary.org/b/isbn/9788576573135-M.jpg"
                alt="Capa de Duna"
                className="h-20 w-14 shrink-0 rounded-lg border border-border-warm object-cover shadow-xs"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    Livro do mês
                  </p>
                  <span className="rounded-full bg-amber-100/80 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    p. 142 / 680
                  </span>
                </div>
                <p className="mt-0.5 truncate font-serif text-base font-semibold text-foreground">
                  Duna — Frank Herbert
                </p>
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-[11px] text-stone-500">
                    <span>Leitura coletiva do clube</span>
                    <span className="font-medium text-foreground">62%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                    <div className="h-full w-[62%] rounded-full bg-accent" />
                  </div>
                </div>
              </div>
            </div>

            {/* Debate with natural page-lock */}
            <div className="mt-4 space-y-2.5">
              <div className="rounded-xl border border-border-warm bg-surface p-3.5">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-semibold text-foreground">@alice_leitora</span>
                  <span>Liberado (p. 95)</span>
                </div>
                <p className="mt-1 text-sm text-stone-700">
                  A construção política de Arrakis logo nos primeiros capítulos já prende demais.
                </p>
              </div>

              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">@bruno_pag</span>
                  <span className="inline-flex items-center gap-1 font-medium text-accent">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Spoiler até p. 210
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-stone-600">
                  Comentário oculto automaticamente — você ainda está na página 142.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pilares da Rede Social */}
      <section className="mt-24">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Feito para ler em companhia
          </span>
          <h2 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Uma rede social literária no seu ritmo
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-border-warm bg-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-accent">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
              Comunidades com ritmo próprio
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Feed dedicado, enquetes para escolher o próximo livro e cargos de
              moderação em clubes públicos, restritos ou privados.
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-accent">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
              Encontros &ldquo;Fikas&rdquo; com RSVP
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Marque bate-papos online ou presenciais, acompanhe quem confirmou
              presença e mantenha o clube vivo entre um capítulo e outro.
            </p>
          </div>

          <div className="rounded-2xl border border-border-warm bg-surface p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100/80 text-accent">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-serif text-lg font-semibold text-foreground">
              Estante compartilhada e sem spoiler
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Organize suas leituras, compartilhe resenhas e debata livremente
              com trava automática por página.
            </p>
          </div>
        </div>
      </section>

      {/* Clubes em destaque (dados reais do PostgreSQL) */}
      <Suspense fallback={null}>
        <FeaturedClubs />
      </Suspense>

      {/* CTA Final */}
      <section className="mt-24 rounded-3xl border border-border-warm bg-[#1c1917] px-6 py-12 text-center text-stone-50 sm:px-12">
        <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
          Bora ler junto?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-stone-300 sm:text-base">
          Crie sua conta em segundos, monte sua estante e entre em um clube.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <AuthModalTrigger
            initialTab="register"
            className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white transition hover:bg-accent-warm"
          >
            Criar minha conta
          </AuthModalTrigger>
          <AuthModalTrigger
            initialTab="login"
            className="rounded-xl border border-stone-700 px-6 py-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800"
          >
            Já tenho conta
          </AuthModalTrigger>
        </div>
      </section>
    </main>
  );
}
