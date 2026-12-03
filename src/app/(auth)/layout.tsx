import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Coffee } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border-warm bg-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg px-2 py-1"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Voltar para o Fika</span>
          </Link>

          <Link
            href="/"
            prefetch={false}
            className="inline-flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-foreground"
          >
            <Coffee className="h-5 w-5 text-accent" aria-hidden="true" />
            <span>Fika</span>
          </Link>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
