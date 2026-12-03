import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <ChapterLabel className="text-ink">
        Página arrancada · erro 404
      </ChapterLabel>
      <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight sm:text-4xl">
        Esta página não está no livro
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft sm:text-base">
        Este clube, discussão ou livro pode ter sido removido ou estar em uma
        estante privada.
      </p>
      <Link href="/" className={buttonClasses("primary", "lg", "mt-7")}>
        Voltar para o início
      </Link>
      <Footnote className="mt-10">
        ou volte algumas páginas e tente de novo
      </Footnote>
    </main>
  );
}
