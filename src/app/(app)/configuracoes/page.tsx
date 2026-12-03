import Link from 'next/link';
import { ArrowLeft, Globe, Lock } from 'lucide-react';
import { requireAuth } from '@/lib/session';
import { PageCard } from '@/components/ui/PageCard';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { SettingsForm } from './settings-form';

export default async function ConfiguracoesPage() {
  const user = await requireAuth();
  const profileHref = user.username ? `/u/${user.username}` : '/';

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={profileHref}
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao perfil
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-foreground">
            Configurações do perfil
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Gerencie suas informações públicas e a privacidade da sua estante.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PageCard padding="lg">
            <SettingsForm
              initialName={user.name ?? ''}
              initialBio={user.bio ?? ''}
              initialImage={user.image ?? ''}
              initialIsPublicShelf={user.isPublicShelf}
            />
          </PageCard>
        </div>

        <aside className="lg:col-span-5">
          <PageCard padding="lg" className="bg-[#faf8f5]">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Prévia do perfil público
            </p>
            <div className="mt-4 flex items-center gap-4">
              <Avatar
                src={user.image}
                alt={user.name ?? `@${user.username ?? 'leitor'}`}
                fallback={user.name ?? user.username ?? 'F'}
                size="lg"
              />
              <div className="min-w-0">
                <p className="truncate font-serif text-lg font-bold text-foreground">
                  {user.name ?? `@${user.username ?? 'leitor'}`}
                </p>
                {user.username && (
                  <p className="truncate text-sm font-medium text-accent">
                    @{user.username}
                  </p>
                )}
              </div>
            </div>

            {user.bio ? (
              <p className="mt-4 text-sm leading-relaxed text-stone-700">{user.bio}</p>
            ) : (
              <p className="mt-4 text-sm italic text-stone-400">
                Sua bio aparecerá aqui quando você preencher ao lado.
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-border-warm pt-4">
              <span className="text-xs font-medium text-stone-500">
                Visibilidade da estante
              </span>
              {user.isPublicShelf ? (
                <Badge variant="ink">
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  Pública
                </Badge>
              ) : (
                <Badge variant="default">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Privada
                </Badge>
              )}
            </div>
          </PageCard>
        </aside>
      </div>
    </main>
  );
}
