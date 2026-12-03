import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-12">
      {/* Painel Editorial Esquerdo (Desktop) */}
      <aside className="hidden border-r border-border-warm bg-surface-subtle/70 p-10 lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <Link href="/" prefetch={false} className="inline-block w-fit">
          <BrandMark size="lg" />
        </Link>

        <div className="max-w-md">
          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
            Ex-Libris Fika
          </p>
          <blockquote className="mt-4 font-serif text-3xl font-normal leading-snug text-foreground">
            &ldquo;A leitura é solitária; o que fazemos com ela depois que
            fechamos o livro,{" "}
            <span className="italic">não precisa ser</span>.&rdquo;
          </blockquote>
          <p className="mt-6 border-t border-border-warm pt-4 text-sm leading-relaxed text-ink-muted">
            Clubes de leitura com ritmo próprio, estante compartilhada e
            debates protegidos por página.
          </p>
        </div>

        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          EDIÇÃO BRASILEIRA · LEITURA COMPARTILHADA
        </p>
      </aside>

      {/* Painel Direito: Formulário */}
      <div className="flex min-h-screen flex-col lg:col-span-7">
        <header className="flex h-16 items-center justify-between border-b border-border-warm px-4 sm:px-8 lg:border-b-0">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-ink-muted transition hover:text-foreground"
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
