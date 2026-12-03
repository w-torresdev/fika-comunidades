import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
        PÁGINA EXTRAVIADA · ERRO 404
      </p>
      <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
        Página não encontrada
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        Este clube, discussão ou livro pode ter sido removido ou estar em uma
        estante privada.
      </p>
      <Link
        href="/"
        className="mt-7 inline-flex items-center rounded-xl bg-foreground px-6 py-3 text-sm font-semibold text-surface transition hover:bg-[#2a2623]"
      >
        Voltar para o início
      </Link>
    </main>
  );
}
