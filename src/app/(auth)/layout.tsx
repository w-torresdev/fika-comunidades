import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink-strong lg:grid lg:grid-cols-12">
      {/* Painel Editorial Esquerdo (Desktop) */}
      <aside className="margin-rule relative hidden border-r border-rule bg-paper-shade/70 p-10 lg:pl-24 lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14 xl:pl-24">
        <Link href="/" prefetch={false} className="inline-block w-fit">
          <BrandMark size="lg" />
        </Link>

        <div className="max-w-md">
          <ChapterLabel className="text-ink">Ex-libris Fika</ChapterLabel>
          <blockquote className="mt-4 font-serif text-3xl font-normal leading-snug text-ink-strong">
            &ldquo;A leitura é solitária; o que fazemos com ela depois que
            fechamos o livro, <span className="italic">não precisa ser</span>
            .&rdquo;
          </blockquote>
          <p className="mt-6 border-t border-rule pt-4 text-sm leading-relaxed text-ink-soft">
            Clubes de leitura com ritmo próprio, estante compartilhada e debates
            protegidos por página.
          </p>
        </div>

        <Footnote>edição brasileira · leitura compartilhada</Footnote>
      </aside>

      {/* Painel Direito: Formulário */}
      <div className="flex min-h-screen flex-col lg:col-span-7">
        <header className="flex h-16 items-center justify-between border-b border-rule px-4 sm:px-8 lg:border-b-0">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-[3px] px-2 py-1 text-sm font-medium text-ink-soft transition hover:text-ink-strong"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar ao início</span>
          </Link>

          <Link href="/" prefetch={false} className="lg:hidden">
            <BrandMark size="sm" />
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
