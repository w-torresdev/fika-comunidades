import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Compass, LogOut, Settings } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";
import { BrandMark } from "@/components/ui/BrandMark";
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
        href={profileHref}
        className="flex items-center gap-2 rounded-full border border-border-warm bg-surface py-1 pl-1 pr-3 text-sm font-medium text-foreground transition hover:border-accent/40 hover:bg-surface-subtle/50"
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
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft font-serif text-xs text-accent">
            {displayName[0]?.toUpperCase() ?? "F"}
          </span>
        )}
        <span className="max-w-[120px] truncate">{displayName}</span>
      </Link>

      <Link
        href="/configuracoes"
        aria-label="Configurações"
        title="Configurações"
        className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-foreground"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
      </Link>

      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Sair"
          title="Sair"
          className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-accent"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-warm bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="text-foreground transition-opacity hover:opacity-85"
        >
          <BrandMark size="md" />
        </Link>

        <nav
          aria-label="Navegação principal"
          className="flex items-center gap-3 sm:gap-5 text-sm font-medium text-ink-muted"
        >
          <Link
            href="/explorar"
            prefetch={false}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors hover:bg-surface-subtle/70 hover:text-foreground"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explorar</span>
          </Link>
          <Suspense
            fallback={
              <div className="h-8 w-28 animate-pulse rounded-lg bg-surface-subtle" />
            }
          >
            <NavbarUserSection />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
