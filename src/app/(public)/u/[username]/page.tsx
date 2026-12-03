import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { EditProfileDrawer } from "@/components/profile/EditProfileDrawer";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";

type Props = {
  params: Promise<{ username: string }>;
};

const STATUS_BADGE: Record<
  string,
  { label: string; variant: BadgeProps["variant"] }
> = {
  READING: { label: "Lendo", variant: "accent" },
  COMPLETED: { label: "Lido", variant: "success" },
  WANT_TO_READ: { label: "Quero ler", variant: "default" },
  PAUSED: { label: "Pausado", variant: "neutral" },
  ABANDONED: { label: "Abandonado", variant: "neutral" },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username },
    select: { name: true, username: true, bio: true },
  });

  if (!user) {
    return { title: "Leitor não encontrado | Fika" };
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
            memberships: { where: { status: "ACTIVE" } },
            reviews: true,
            userBooks: { where: { status: "COMPLETED" } },
          },
        },
        memberships: {
          where: {
            status: "ACTIVE",
            club: { privacy: "PUBLIC" },
          },
          take: 6,
          orderBy: { joinedAt: "desc" },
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
          orderBy: { progressUpdatedAt: "desc" },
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
  const joinedLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    year: "numeric",
  })
    .format(profile.createdAt)
    .toUpperCase();

  const readingNow = canViewShelf
    ? profile.userBooks.find((item) => item.status === "READING")
    : undefined;
  const shelfBooks = readingNow
    ? profile.userBooks.filter((item) => item.id !== readingNow.id)
    : profile.userBooks;

  const readingPct =
    readingNow?.book.pageCount && readingNow.book.pageCount > 0
      ? Math.min(
          100,
          Math.round((readingNow.currentPage / readingNow.book.pageCount) * 100)
        )
      : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Cabeçalho Ex-Libris */}
      <header className="border-b border-border-warm pb-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-5">
            <Avatar
              src={profile.image}
              alt={profile.name ?? `@${profile.username}`}
              fallback={profile.name ?? profile.username ?? "F"}
              size="xl"
            />
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                @{profile.username} · DESDE {joinedLabel}
              </p>
              <h1 className="mt-1 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
                {profile.name ?? profile.username}
              </h1>
              {profile.bio && (
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          {isOwner && (
            <div className="shrink-0">
              <EditProfileDrawer
                initialName={profile.name ?? ""}
                initialBio={profile.bio ?? ""}
                initialImage={profile.image ?? ""}
                initialIsPublicShelf={profile.isPublicShelf}
              />
            </div>
          )}
        </div>

        {/* Métricas serifadas separadas por fios */}
        <div className="mt-8 grid grid-cols-3 divide-x divide-border-warm border-t border-border-warm pt-6">
          <div className="pr-4">
            <p className="font-serif text-2xl font-normal text-foreground sm:text-3xl">
              {profile._count.userBooks}
            </p>
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              Livros lidos
            </p>
          </div>
          <div className="px-4 sm:px-6">
            <p className="font-serif text-2xl font-normal text-foreground sm:text-3xl">
              {profile._count.memberships}
            </p>
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              Clubes ativos
            </p>
          </div>
          <div className="pl-4 sm:pl-6">
            <p className="font-serif text-2xl font-normal text-foreground sm:text-3xl">
              {profile._count.reviews}
            </p>
            <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              Resenhas
            </p>
          </div>
        </div>
      </header>

      {/* Conteúdo em 2 Colunas Assimétricas */}
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        {/* Coluna Lateral: Lendo Agora + Clubes */}
        <aside className="space-y-8 lg:col-span-4">
          {readingNow && (
            <section className="rounded-xl border border-border-warm bg-surface p-6">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                Lendo agora
              </p>
              <div className="mt-4 flex flex-col items-start gap-4">
                <BookCover
                  title={readingNow.book.title}
                  coverUrl={readingNow.book.coverUrl}
                  author={readingNow.book.authors[0]}
                  size="lg"
                  priority
                />
                <div className="w-full min-w-0">
                  <h2 className="font-serif text-xl font-normal leading-snug text-foreground">
                    {readingNow.book.title}
                  </h2>
                  {readingNow.book.authors.length > 0 && (
                    <p className="mt-1 text-sm text-ink-muted">
                      {readingNow.book.authors.join(", ")}
                    </p>
                  )}

                  {readingNow.book.pageCount && readingNow.book.pageCount > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                        <span>
                          {readingNow.currentPage} / {readingNow.book.pageCount}{" "}
                          PÁGS
                        </span>
                        <span>{readingPct}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${readingPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center justify-between border-b border-border-warm pb-3">
              <h2 className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Clubes de que participa
              </h2>
              <span className="font-mono text-[11px] text-ink-faint">
                {profile.memberships.length}
              </span>
            </div>

            {profile.memberships.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Nenhum clube público listado.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-border-warm">
                {profile.memberships.map(({ id, club }) => (
                  <li key={id}>
                    <Link
                      href={`/c/${club.slug}`}
                      prefetch={false}
                      className="group flex items-center justify-between gap-3 py-3 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-serif text-base text-foreground transition-colors group-hover:text-accent">
                          {club.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                          <Users className="h-3 w-3" aria-hidden="true" />
                          {club.memberCount}{" "}
                          {club.memberCount === 1 ? "leitor" : "leitores"}
                        </p>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        {/* Coluna Principal: Estante de Leitura */}
        <section className="lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border-warm pb-3">
            <h2 className="font-serif text-2xl font-normal text-foreground">
              Estante de leitura
            </h2>
            {canViewShelf && (
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                {shelfBooks.length}{" "}
                {shelfBooks.length === 1 ? "título" : "títulos"}
              </span>
            )}
          </div>

          {!canViewShelf ? (
            <div className="mt-6 rounded-xl border border-border-warm bg-surface-subtle/50 p-8 text-center">
              <p className="font-serif text-lg text-foreground">
                Estante privada
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Este leitor optou por manter sua estante visível apenas para si.
              </p>
            </div>
          ) : shelfBooks.length === 0 ? (
            <div className="mt-6 rounded-xl border border-border-warm bg-surface p-8 text-center">
              <p className="font-serif text-lg text-foreground">
                Estante ainda vazia
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {isOwner
                  ? "Adicione livros à sua estante ao participar de um clube."
                  : "Nenhum livro registrado na estante ainda."}
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {shelfBooks.map((item) => {
                const badge = STATUS_BADGE[item.status] ?? {
                  label: item.status,
                  variant: "default" as const,
                };
                const pct =
                  item.book.pageCount && item.book.pageCount > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (item.currentPage / item.book.pageCount) * 100
                        )
                      )
                    : null;

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 rounded-xl border border-border-warm bg-surface p-4"
                  >
                    <BookCover
                      title={item.book.title}
                      coverUrl={item.book.coverUrl}
                      author={item.book.authors[0]}
                      size="sm"
                    />
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <Badge variant={badge.variant} mono>
                          {badge.label}
                        </Badge>
                        <h3 className="mt-2 line-clamp-2 font-serif text-base font-normal leading-snug text-foreground">
                          {item.book.title}
                        </h3>
                        {item.book.authors.length > 0 && (
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {item.book.authors[0]}
                          </p>
                        )}
                      </div>

                      {pct !== null && item.status === "READING" && (
                        <div className="mt-3">
                          <div className="h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                            <div
                              className="h-full rounded-full bg-accent"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                            {pct}% lido
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function UserProfilePage(props: Props) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="h-44 animate-pulse rounded-xl border border-border-warm bg-surface" />
        </main>
      }
    >
      <ProfileContent {...props} />
    </Suspense>
  );
}
