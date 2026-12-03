import Link from "next/link";
import { AuthModalTrigger } from "@/components/auth/AuthModalTrigger";

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50 py-8 text-sm text-stone-600">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p>
          <strong className="font-semibold text-stone-800">Fika</strong> —
          A rede social para quem ama clubes do livro.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/explorar" prefetch={false} className="hover:text-stone-900">
            Explorar clubes
          </Link>
          <AuthModalTrigger initialTab="login" className="hover:text-stone-900">
            Entrar
          </AuthModalTrigger>
        </div>
      </div>
    </footer>
  );
}
