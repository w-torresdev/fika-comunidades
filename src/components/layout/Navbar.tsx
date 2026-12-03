import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Compass, LogOut, Plus, Settings } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";
import { BrandMark } from "@/components/ui/BrandMark";
import { BookSearchCombobox } from "@/components/books/BookSearchCombobox";
import { NavbarAuthButtons } from "./NavbarAuthButtons";

async function NavbarUserSection() {
  const user = await getCurrentUser();

  if (!user) {
    return <NavbarAuthButtons />;
  }

  const profileHref = user.username ? `/u/${user.username}` : "/onboarding";
  const displayName = user.name ?? (user.username ? `@${user.username}` : "Minha conta");

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/novo-clube"
        className="hidden items-center gap-1 rounded-[3px] border border-rule bg-paper-raised px-2.5 py-1 text-xs font-medium text-ink-strong transition-colors hover:border-ink/50 hover:bg-paper-shade sm:inline-flex"
      >
        <Plus className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
        <span>Novo clube</span>
      </Link>

      <Link
        href={profileHref}
        className="flex items-center gap-2 rounded-full border border-rule bg-paper-raised py-1 pl-1 pr-3 text-sm font-medium text-ink-strong transition hover:border-ink/40 hover:bg-paper-shade/50"
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={displayName}
            width={24}
            height={24}
            className="h-6 w-6 rounded-full object-cover"
          />
        ) : (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-paper-shade font-serif text-xs text-ink">
            {displayName[0]?.toUpperCase() ?? "F"}
          </span>
        )}
        <span className="max-w-[120px] truncate">{displayName}</span>
      </Link>

      <Link
        href="/configuracoes"
        aria-label="Configurações"
        title="Configurações"
        className="rounded-[3px] p-1.5 text-ink-soft transition-colors hover:bg-paper-shade hover:text-ink-strong"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
      </Link>

      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Sair"
          title="Sair"
          className="rounded-[3px] p-1.5 text-ink-soft transition-colors hover:bg-paper-shade hover:text-margin"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 text-ink-strong transition-opacity hover:opacity-85"
        >
          <BrandMark size="md" />
        </Link>

        <div className="hidden flex-1 justify-center md:flex">
          <BookSearchCombobox
            compact
            placeholder="Buscar livro por título, autor ou ISBN..."
            className="max-w-sm"
          />
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex shrink-0 items-center gap-3 text-sm font-medium text-ink-soft sm:gap-5"
        >
          <Link
            href="/explorar"
            prefetch={false}
            className="flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 transition-colors hover:bg-paper-shade/70 hover:text-ink-strong"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explorar</span>
          </Link>
          <Suspense
            fallback={
              <div className="h-8 w-28 animate-pulse rounded-[3px] bg-paper-shade" />
            }
          >
            <NavbarUserSection />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
