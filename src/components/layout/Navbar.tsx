import Link from "next/link";
import { Coffee, Compass, PlusCircle } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-stone-900"
        >
          <Coffee className="h-5 w-5 text-amber-700" aria-hidden="true" />
          <span>Fika</span>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="flex items-center gap-4 text-sm font-medium text-stone-700"
        >
          <Link
            href="/explorar"
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explorar</span>
          </Link>
          <Link
            href="/novo-clube"
            className="flex items-center gap-1.5 rounded-md bg-amber-800 px-3 py-1.5 text-stone-50 transition-colors hover:bg-amber-900"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>Criar clube</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
