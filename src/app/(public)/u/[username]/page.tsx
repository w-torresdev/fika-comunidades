import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { BookOpen, Calendar, ArrowRight, Users } from 'lucide-react';
import { EditProfileDrawer } from '@/components/profile/EditProfileDrawer';

type Props = {
  params: Promise<{ username: string }>;
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  READING: { label: 'Lendo', className: 'bg-amber-100 text-amber-900' },
  COMPLETED: { label: 'Lido', className: 'bg-emerald-100 text-emerald-900' },
  WANT_TO_READ: { label: 'Quero ler', className: 'bg-sky-100 text-sky-900' },
  PAUSED: { label: 'Pausado', className: 'bg-stone-200 text-stone-700' },
  ABANDONED: { label: 'Abandonado', className: 'bg-rose-100 text-rose-900' },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username },
    select: { name: true, username: true, bio: true },
  });

  if (!user) {
    return { title: 'Leitor não encontrado | Fika' };
  }

  return {
    title: `${user.name ?? user.username} (@${user.username}) | Fika`,
    description: user.bio ?? `Perfil de leitura de @${user.username} no Fika.`,
  };
}

async function ProfileContent({ params }: Props) {
  await connection();
  const { username } = await params;

  const [currentUser, profile] = await Promise.all([
    getCurrentUser(),
    db.user.findUnique({
      where: { username },
      select: {
        id: true,
        name: true,
        username: true,
        bio: true,
        image: true,
        isPublicShelf: true,
        createdAt: true,
        _count: {
          select: {
            memberships: { where: { status: 'ACTIVE' } },
            reviews: true,
            userBooks: { where: { status: 'COMPLETED' } },
          },
        },
        memberships: {
          where: {
            status: 'ACTIVE',
            club: { privacy: 'PUBLIC' },
          },
          take: 6,
          orderBy: { joinedAt: 'desc' },
          select: {
            id: true,
            club: {
              select: {
                id: true,
                slug: true,
                name: true,
                memberCount: true,
              },
            },
          },
        },
        userBooks: {
          take: 12,
          orderBy: { progressUpdatedAt: 'desc' },
          select: {
            id: true,
            status: true,
            currentPage: true,
            book: {
              select: {
                slug: true,
                title: true,
                authors: true,
                coverUrl: true,
                pageCount: true,
              },
            },
          },
        },
      },
    }),
  ]);

  if (!profile) {
    notFound();
  }

  const isOwner = currentUser?.id === profile.id;
  const canViewShelf = profile.isPublicShelf || isOwner;
  const joinedLabel = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(profile.createdAt);

  const readingNow = canViewShelf
    ? profile.userBooks.find((item) => item.status === 'READING')
    : undefined;
  const shelfBooks = readingNow
    ? profile.userBooks.filter((item) => item.id !== readingNow.id)
    : profile.userBooks;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      {/* Header editorial de perfil */}
      <section className="overflow-hidden rounded-3xl border border-border-warm bg-surface shadow-sm">
        <div
          className="h-28 w-full bg-gradient-to-r from-[#f3eadf] via-[#faf3ea] to-[#ede2d2] sm:h-32"
          aria-hidden="true"
        />

        <div className="px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {profile.image ? (
                <Image
                  src={profile.image}
                  alt={profile.name ?? `@${profile.username}`}
                  width={96}
                  height={96}
                  className="h-20 w-20 shrink-0 rounded-full border-4 border-surface object-cover shadow-md sm:h-24 sm:w-24"
                />
              ) : (
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-surface bg-amber-100 font-serif text-2xl font-bold text-accent shadow-md sm:h-24 sm:w-24 sm:text-3xl">
                  {(profile.name ?? profile.username ?? 'F')[0]?.toUpperCase()}
                </div>
              )}

              <div className="pb-1">
                <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
                  {profile.name ?? `@${profile.username}`}
                </h1>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="font-medium text-accent">@{profile.username}</span>
                  <span className="inline-flex items-center gap-1 text-xs text-stone-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    No Fika desde {joinedLabel}
                  </span>
                </div>
              </div>
            </div>

            {isOwner && (
              <div className="sm:pb-1">
                <EditProfileDrawer
                  initialName={profile.name ?? ''}
                  initialBio={profile.bio ?? ''}
                  initialImage={profile.image ?? ''}
                  initialIsPublicShelf={profile.isPublicShelf}
                />
              </div>
            )}
          </div>

          {profile.bio && (
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-stone-700 sm:text-base">
              {profile.bio}
            </p>
          )}

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border-warm pt-6 text-center">
            <a
              href="#clubes"
              className="rounded-xl border border-border-warm bg-[#faf8f5] px-3 py-3 transition hover:border-accent/40"
            >
              <p className="font-serif text-xl font-bold text-foreground">
                {profile._count.memberships}
              </p>
              <p className="text-xs font-medium text-stone-600">Clubes</p>
            </a>
            <a
              href="#estante"
              className="rounded-xl border border-border-warm bg-[#faf8f5] px-3 py-3 transition hover:border-accent/40"
            >
              <p className="font-serif text-xl font-bold text-foreground">
                {profile._count.userBooks}
              </p>
              <p className="text-xs font-medium text-stone-600">Livros lidos</p>
            </a>
            <div className="rounded-xl border border-border-warm bg-[#faf8f5] px-3 py-3">
              <p className="font-serif text-xl font-bold text-foreground">
                {profile._count.reviews}
              </p>
              <p className="text-xs font-medium text-stone-600">Resenhas</p>
            </div>
          </div>
        </div>
      </section>

      {/* Destaque Lendo Agora */}
      {readingNow && (
        <section className="mt-8 rounded-2xl border border-border-warm bg-surface p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">
              Lendo agora
            </span>
          </div>

          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
            {readingNow.book.coverUrl ? (
              <Image
                src={readingNow.book.coverUrl}
                alt={`Capa de ${readingNow.book.title}`}
                width={96}
                height={140}
                className="h-36 w-24 shrink-0 rounded-xl border border-border-warm object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-36 w-24 shrink-0 items-center justify-center rounded-xl border border-border-warm bg-amber-50 text-accent">
                <BookOpen className="h-7 w-7" aria-hidden="true" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-xl font-bold text-foreground">
                {readingNow.book.title}
              </h2>
              {readingNow.book.authors.length > 0 && (
                <p className="mt-0.5 text-sm text-stone-600">
                  {readingNow.book.authors.join(', ')}
                </p>
              )}

              {readingNow.book.pageCount ? (
                (() => {
                  const pct = Math.min(
                    100,
                    Math.round((readingNow.currentPage / readingNow.book.pageCount) * 100)
                  );
                  return (
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-xs font-medium text-stone-600">
                        <span>Progresso de leitura</span>
                        <span className="text-foreground">
                          {readingNow.currentPage} / {readingNow.book.pageCount} págs · {pct}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                        <div
                          className="h-full rounded-full bg-accent transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()
              ) : (
                <p className="mt-3 text-xs font-medium text-stone-600">
                  Página atual: {readingNow.currentPage}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Clubes de que participa */}
      <section
        id="clubes"
        className="mt-8 rounded-2xl border border-border-warm bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-foreground">
            Clubes de que participa
          </h2>
          <Link
            href="/explorar"
            prefetch={false}
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent transition hover:underline"
          >
            Explorar clubes
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {profile.memberships.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-[#faf8f5] p-6 text-center">
            <p className="text-sm text-stone-600">
              {isOwner
                ? 'Você ainda não participa de nenhum clube público.'
                : 'Este leitor ainda não participa de clubes públicos.'}
            </p>
            {isOwner && (
              <Link
                href="/explorar"
                prefetch={false}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7c2d12]"
              >
                Encontrar um clube
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {profile.memberships.map(({ club }) => (
              <li key={club.id}>
                <Link
                  href={`/c/${club.slug}`}
                  prefetch={false}
                  className="flex items-center justify-between rounded-xl border border-border-warm bg-[#faf8f5] p-4 transition hover:border-accent/40 hover:bg-surface"
                >
                  <div className="min-w-0">
                    <p className="truncate font-serif text-base font-semibold text-foreground">
                      {club.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500">
                      <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {club.memberCount} {club.memberCount === 1 ? 'membro' : 'membros'}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-stone-400" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Estante organizada */}
      <section
        id="estante"
        className="mt-8 rounded-2xl border border-border-warm bg-surface p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-foreground">Estante de leitura</h2>
          {!profile.isPublicShelf && (
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">
              Privada
            </span>
          )}
        </div>

        {!canViewShelf ? (
          <p className="mt-4 text-sm text-stone-500">
            Estante fechada para visitantes.
          </p>
        ) : profile.userBooks.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border-warm bg-[#faf8f5] p-6 text-center">
            <p className="text-sm text-stone-600">
              {isOwner
                ? 'Sua estante ainda está vazia. Que tal adicionar sua primeira leitura?'
                : 'Ainda não há livros por aqui.'}
            </p>
            {isOwner && (
              <Link
                href="/estante"
                prefetch={false}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7c2d12]"
              >
                Montar minha estante
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        ) : shelfBooks.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">
            Todos os livros atuais estão em destaque acima.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {shelfBooks.map((item) => {
              const badge = STATUS_BADGE[item.status] ?? {
                label: item.status,
                className: 'bg-stone-100 text-stone-700',
              };
              const pct =
                item.book.pageCount && item.book.pageCount > 0
                  ? Math.min(100, Math.round((item.currentPage / item.book.pageCount) * 100))
                  : null;

              return (
                <li
                  key={item.id}
                  className="flex gap-3.5 rounded-xl border border-border-warm bg-surface p-4 transition hover:border-accent/40"
                >
                  {item.book.coverUrl ? (
                    <Image
                      src={item.book.coverUrl}
                      alt={`Capa de ${item.book.title}`}
                      width={56}
                      height={80}
                      className="h-20 w-14 shrink-0 rounded-lg border border-border-warm object-cover shadow-xs"
                    />
                  ) : (
                    <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg border border-border-warm bg-amber-50 text-accent">
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate font-serif font-semibold text-foreground">
                        {item.book.title}
                      </p>
                      <p className="truncate text-xs text-stone-500">
                        {item.book.authors.join(', ')}
                      </p>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`rounded-full px-2.5 py-0.5 font-medium ${badge.className}`}>
                          {badge.label}
                        </span>
                        {item.book.pageCount ? (
                          <span className="font-medium text-stone-600">
                            {item.currentPage} / {item.book.pageCount} págs
                          </span>
                        ) : (
                          <span className="font-medium text-stone-600">p. {item.currentPage}</span>
                        )}
                      </div>
                      {pct !== null && (
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function PublicProfilePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-10">Carregando perfil...</div>}>
      <ProfileContent params={params} />
    </Suspense>
  );
}
