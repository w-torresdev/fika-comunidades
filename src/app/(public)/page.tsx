import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Coffee,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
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
            select: { title: true, authors: true },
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
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Comunidades abertas
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Clubes lendo agora
          </h2>
        </div>
        <Link
          href="/explorar"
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
              className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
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
                <div className="mt-5 border-t border-stone-100 pt-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-stone-400">
                    Leitura atual
                  </p>
                  <p className="mt-0.5 truncate text-sm font-medium text-stone-800">
                    {currentBook.title}
                  </p>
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
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-medium text-amber-900">
            <Coffee className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
            Clubes do livro organizados, sem spoilers
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Um café, um bom livro e uma conversa no ritmo certo.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Centralize seu clube do livro com discussões por capítulo, trava
            inteligente de spoilers vinculada à sua página atual, estante
            coletiva e agenda de encontros.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/cadastro"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-800 px-6 py-3 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-amber-900"
            >
              Começar gratuitamente
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/explorar"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
            >
              Explorar clubes
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              Trava automática por página
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-amber-700" aria-hidden="true" />
              Clubes públicos, restritos ou privados
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-stone-700" aria-hidden="true" />
              Estante pessoal integrada
            </span>
          </div>
        </div>

        {/* Visual preview card: Spoiler Shield */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-stone-200 bg-gradient-to-br from-amber-50/70 via-white to-stone-100/70 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-stone-200/80 pb-4">
              <div>
                <p className="text-xs font-medium text-stone-500">Sua leitura atual</p>
                <p className="text-sm font-semibold text-stone-900">Duna — Frank Herbert</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                Página 142 / 680
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs text-stone-500">
                  <span className="font-medium text-stone-800">@alice_leitora</span>
                  <span>Liberado (p. 95)</span>
                </div>
                <p className="mt-1.5 text-sm text-stone-700">
                  A construção política de Arrakis logo nos primeiros capítulos já prende demais.
                </p>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-stone-800">@bruno_pag</span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-900">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Spoiler até p. 210
                  </span>
                </div>
                <p className="mt-2 text-xs text-stone-600">
                  Conteúdo oculto automaticamente porque você ainda está na página 142.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona */}
      <section className="mt-24">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
            Como funciona
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
            Feito para quem lê no próprio tempo
          </h2>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-semibold text-stone-900">
              Zero spoilers acidentais
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Marque sua página atual e o servidor oculta automaticamente
              discussões de capítulos à frente até você alcançá-los.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
              <MessageSquare className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-semibold text-stone-900">
              Debates organizados
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Clubes públicos, restritos ou privados com tópicos por livro,
              comentários aninhados e moderação dedicada.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-semibold text-stone-900">
              Estante, resenhas e encontros
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Acompanhe seu histórico de leitura no perfil público, escreva
              resenhas e confirme presença nos encontros do clube.
            </p>
          </div>
        </div>
      </section>

      {/* Clubes em destaque (dados reais do PostgreSQL) */}
      <Suspense fallback={null}>
        <FeaturedClubs />
      </Suspense>

      {/* CTA Final */}
      <section className="mt-24 rounded-3xl border border-stone-200 bg-stone-900 px-6 py-12 text-center text-stone-50 sm:px-12">
        <Sparkles className="mx-auto h-6 w-6 text-amber-400" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
          Pronto para abrir o próximo capítulo?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-stone-300 sm:text-base">
          Crie sua conta gratuita, monte sua estante e participe de clubes de
          leitura sem medo de spoilers.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/cadastro"
            className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-500"
          >
            Criar minha conta
          </Link>
          <Link
            href="/entrar"
            className="rounded-xl border border-stone-700 px-6 py-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-800"
          >
            Já tenho conta
          </Link>
        </div>
      </section>
    </main>
  );
}
