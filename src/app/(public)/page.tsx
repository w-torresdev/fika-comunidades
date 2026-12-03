import Link from "next/link";
import { BookOpen, ShieldCheck, Users } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <section className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-900">
          Clubes do livro organizados, sem spoilers
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
          Um café, um bom livro e uma conversa no ritmo certo.
        </h1>
        <p className="mt-4 text-lg text-stone-600">
          Centralize seu clube do livro com discussões por capítulo, trava
          inteligente de spoilers vinculada à página atual, estante coletiva e
          agenda de encontros.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/explorar"
            className="rounded-md bg-amber-800 px-5 py-2.5 text-sm font-medium text-stone-50 transition-colors hover:bg-amber-900"
          >
            Explorar clubes
          </Link>
          <Link
            href="/novo-clube"
            className="rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100"
          >
            Criar meu clube
          </Link>
        </div>
      </section>

      <section className="mt-20 grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-stone-900">
            Zero spoilers acidentais
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Marque sua página atual e o servidor oculta automaticamente
            discussões de capítulos à frente.
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <Users className="h-6 w-6 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-stone-900">
            Comunidades organizadas
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Clubes públicos, restritos ou privados com estante coletiva,
            moderação e encontros com RSVP.
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <BookOpen className="h-6 w-6 text-amber-700" aria-hidden="true" />
          <h2 className="mt-3 font-semibold text-stone-900">
            Estante e resenhas
          </h2>
          <p className="mt-1.5 text-sm text-stone-600">
            Acompanhe suas leituras no perfil pessoal e compartilhe resenhas
            com seus clubes.
          </p>
        </div>
      </section>
    </main>
  );
}
