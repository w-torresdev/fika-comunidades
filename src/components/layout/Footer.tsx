import Link from "next/link";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";
import { BrandMark } from "@/components/ui/BrandMark";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper-shade/60 text-sm text-ink-soft">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/" className="inline-block text-ink-strong">
              <BrandMark size="md" />
            </Link>
            <p className="mt-3 max-w-sm font-serif text-base italic leading-relaxed text-ink-soft">
              &ldquo;Para quem sublinha margens e guarda conversa para o próximo
              capítulo.&rdquo;
            </p>
          </div>

          <div className="md:col-span-3">
            <ChapterLabel>Leitura & clubes</ChapterLabel>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/explorar"
                  prefetch={false}
                  className="transition-colors hover:text-ink"
                >
                  Explorar clubes
                </Link>
              </li>
              <li>
                <Link
                  href="/configuracoes"
                  prefetch={false}
                  className="transition-colors hover:text-ink"
                >
                  Minha estante e conta
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <ChapterLabel>Participar</ChapterLabel>
            <ul className="mt-3 space-y-2">
              <li>
                <AuthModalTrigger
                  initialTab="login"
                  className="transition-colors hover:text-ink"
                >
                  Entrar na minha conta
                </AuthModalTrigger>
              </li>
              <li>
                <AuthModalTrigger
                  initialTab="register"
                  className="transition-colors hover:text-ink"
                >
                  Criar conta gratuita
                </AuthModalTrigger>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-rule pt-6 sm:flex-row sm:items-center">
          <Footnote>ex-libris Fika · edição brasileira</Footnote>
          <Footnote n={2}>leitura compartilhada, sem spoilers</Footnote>
        </div>
      </div>
    </footer>
  );
}
