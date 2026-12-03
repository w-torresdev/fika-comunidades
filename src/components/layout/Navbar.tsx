import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Coffee, Compass, LogOut, Settings } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/app/(auth)/actions";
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
        className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-stone-800 transition hover:border-amber-300 hover:bg-amber-50/50"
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
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-xs font-semibold text-amber-900">
            {displayName[0]?.toUpperCase() ?? "F"}
          </span>
        )}
        <span className="max-w-[120px] truncate">{displayName}</span>
      </Link>

      <Link
        href="/configuracoes"
        aria-label="Configurações"
        title="Configurações"
        className="rounded-md p-1.5 text-stone-600 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
      </Link>

      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Sair"
          title="Sair"
          className="rounded-md p-1.5 text-stone-600 transition-colors hover:bg-stone-200/60 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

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
            prefetch={false}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Explorar</span>
          </Link>
          <Suspense
            fallback={
              <div className="h-8 w-28 animate-pulse rounded-md bg-stone-200/70" />
            }
          >
            <NavbarUserSection />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}
