import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { BookOpen } from 'lucide-react';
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
  const currentUser = await getCurrentUser();

  const profile = await db.user.findUnique({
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
      userBooks: {
        take: 6,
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
  });

  if (!profile) {
    notFound();
  }

  const isOwner = currentUser?.id === profile.id;
  const canViewShelf = profile.isPublicShelf || isOwner;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <section className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-orange-50/40 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {profile.image ? (
              <img
                src={profile.image}
                alt={profile.name ?? `@${profile.username}`}
                className="h-16 w-16 shrink-0 rounded-full border-2 border-amber-200 object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-100 text-xl font-semibold text-amber-900">
                {(profile.name ?? profile.username ?? 'F')[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-stone-900">
                {profile.name ?? `@${profile.username}`}
              </h1>
              <p className="text-sm font-medium text-amber-800">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-700">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {isOwner && (
            <EditProfileDrawer
              initialName={profile.name ?? ''}
              initialBio={profile.bio ?? ''}
              initialImage={profile.image ?? ''}
              initialIsPublicShelf={profile.isPublicShelf}
            />
          )}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-amber-200/60 pt-6 text-center">
          <div className="rounded-xl border border-amber-200/70 bg-amber-50/80 px-3 py-3">
            <p className="text-xl font-bold text-amber-900">{profile._count.memberships}</p>
            <p className="text-xs font-medium text-amber-800">Clubes</p>
          </div>
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/80 px-3 py-3">
            <p className="text-xl font-bold text-emerald-900">{profile._count.userBooks}</p>
            <p className="text-xs font-medium text-emerald-800">Livros lidos</p>
          </div>
          <div className="rounded-xl border border-sky-200/70 bg-sky-50/80 px-3 py-3">
            <p className="text-xl font-bold text-sky-900">{profile._count.reviews}</p>
            <p className="text-xs font-medium text-sky-800">Resenhas</p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-stone-900">Estante de leitura</h2>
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
          <p className="mt-4 text-sm text-stone-500">
            Ainda não há livros por aqui.
          </p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {profile.userBooks.map((item) => {
              const badge = STATUS_BADGE[item.status] ?? {
                label: item.status,
                className: 'bg-stone-100 text-stone-700',
              };
              return (
                <li
                  key={item.id}
                  className="flex gap-3.5 rounded-xl border border-stone-200 bg-white p-4 transition hover:border-amber-300 hover:bg-amber-50/30"
                >
                  {item.book.coverUrl ? (
                    <img
                      src={item.book.coverUrl}
                      alt={`Capa de ${item.book.title}`}
                      className="h-20 w-14 shrink-0 rounded-lg border border-stone-200 object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
                      <BookOpen className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate font-medium text-stone-900">{item.book.title}</p>
                      <p className="truncate text-xs text-stone-500">{item.book.authors.join(', ')}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className={`rounded-full px-2.5 py-0.5 font-medium ${badge.className}`}>
                        {badge.label}
                      </span>
                      {item.book.pageCount ? (
                        <span className="font-medium text-stone-600">
                          p. {item.currentPage} / {item.book.pageCount}
                        </span>
                      ) : (
                        <span className="font-medium text-stone-600">p. {item.currentPage}</span>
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
