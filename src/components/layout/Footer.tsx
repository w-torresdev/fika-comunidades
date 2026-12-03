import Link from "next/link";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";
import { BrandMark } from "@/components/ui/BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-border-warm bg-surface-subtle/50 text-sm text-ink-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link href="/" className="inline-block text-foreground">
              <BrandMark size="md" />
            </Link>
            <p className="mt-3 max-w-sm font-serif text-base italic leading-relaxed text-ink-muted">
              &ldquo;Para quem sublinha margens e guarda conversa para o próximo
              capítulo.&rdquo;
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              Leitura & Clubes
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/explorar"
                  prefetch={false}
                  className="transition-colors hover:text-foreground"
                >
                  Explorar clubes
                </Link>
              </li>
              <li>
                <Link
                  href="/configuracoes"
                  prefetch={false}
                  className="transition-colors hover:text-foreground"
                >
                  Minha estante e conta
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              Participar
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <AuthModalTrigger
                  initialTab="login"
                  className="transition-colors hover:text-foreground"
                >
                  Entrar na minha conta
                </AuthModalTrigger>
              </li>
              <li>
                <AuthModalTrigger
                  initialTab="register"
                  className="transition-colors hover:text-foreground"
                >
                  Criar conta gratuita
                </AuthModalTrigger>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border-warm pt-6 font-mono text-[11px] uppercase tracking-wider text-ink-faint sm:flex-row sm:items-center">
          <span>EX-LIBRIS FIKA · EDIÇÃO BRASILEIRA</span>
          <span>LEITURA COMPARTILHADA SEM SPOILERS</span>
        </div>
      </div>
    </footer>
  );
}
