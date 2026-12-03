import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium uppercase tracking-wider text-amber-800">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-stone-900">
        Página não encontrada
      </h1>
      <p className="mt-2 text-stone-600">
        Este clube, discussão ou livro pode ter sido removido ou ser privado.
      </p>
      <Link
        href="/explorar"
        className="mt-6 rounded-md bg-amber-800 px-4 py-2 text-sm font-medium text-stone-50 transition-colors hover:bg-amber-900"
      >
        Explorar clubes públicos
      </Link>
    </main>
  );
}
