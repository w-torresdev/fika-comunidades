import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { EditProfileDrawer } from "@/components/profile/EditProfileDrawer";
import { BookSearchCombobox } from "@/components/books/BookSearchCombobox";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { MarginNote } from "@/components/ui/MarginNote";
import { MarginRule } from "@/components/ui/MarginRule";
import { PageCard } from "@/components/ui/PageCard";
import { ReadingProgress } from "@/components/ui/ReadingProgress";

type Props = {
  params: Promise<{ username: string }>;
};

const STATUS_BADGE: Record<
  string,
  { label: string; variant: BadgeProps["variant"] }
> = {
  READING: { label: "Lendo", variant: "highlight" },
  COMPLETED: { label: "Lido", variant: "ink" },
  WANT_TO_READ: { label: "Quero ler", variant: "default" },
  PAUSED: { label: "Pausado", variant: "default" },
  ABANDONED: { label: "Abandonado", variant: "default" },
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
            reviews: true,
            userBooks: { where: { status: "COMPLETED" } },
          },
        },
        memberships: {
          where: {
            status: "ACTIVE",
            club: { deletedAt: null },
          },
          orderBy: { joinedAt: "desc" },
          select: {
            id: true,
            club: {
              select: {
                id: true,
                slug: true,
                name: true,
                avatarUrl: true,
                privacy: true,
                memberCount: true,
                books: {
                  where: { status: "CURRENT" },
                  take: 1,
                  select: {
                    book: {
                      select: { title: true },
                    },
                  },
                },
              },
            },
          },
        },
        userBooks: {
          take: 24,
          orderBy: { progressUpdatedAt: "desc" },
          select: {
            id: true,
            status: true,
            currentPage: true,
            currentChapter: true,
            totalPagesOverride: true,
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
  const visibleMemberships = isOwner
    ? profile.memberships
    : profile.memberships.filter((m) => m.club.privacy !== "PRIVATE");
  const joinedLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    year: "numeric",
  }).format(profile.createdAt);

  const readingNow = canViewShelf
    ? profile.userBooks.find((item) => item.status === "READING")
    : undefined;
  const shelfBooks = canViewShelf ? profile.userBooks : [];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <MarginRule>
        {/* Cabeçalho Ex-Libris */}
        <header className="border-b border-rule pb-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-5">
              <Avatar
                src={profile.image}
                alt={profile.name ?? `@${profile.username}`}
                fallback={profile.name ?? profile.username ?? "F"}
                size="xl"
              />
              <div className="min-w-0">
                <ChapterLabel>
                  Ex-libris de @{profile.username} · no Fika desde {joinedLabel}
                </ChapterLabel>
                <h1 className="mt-1 font-serif text-3xl font-normal tracking-tight text-ink-strong sm:text-4xl">
                  {profile.name ?? profile.username}
                </h1>
                {profile.bio && (
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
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
          <div className="mt-8 grid grid-cols-3 divide-x divide-rule border-t border-rule pt-6">
            <div className="pr-4">
              <p className="font-serif text-2xl font-normal text-ink-strong sm:text-3xl">
                {profile._count.userBooks}
              </p>
              <p className="mt-0.5 font-serif text-[14px] italic text-ink-faint">
                Livros lidos
              </p>
            </div>
            <div className="px-4 sm:px-6">
              <p className="font-serif text-2xl font-normal text-ink-strong sm:text-3xl tabular-nums">
                {visibleMemberships.length}
              </p>
              <p className="mt-0.5 font-serif text-[14px] italic text-ink-faint">
                Clubes ativos
              </p>
            </div>
            <div className="pl-4 sm:pl-6">
              <p className="font-serif text-2xl font-normal text-ink-strong sm:text-3xl">
                {profile._count.reviews}
              </p>
              <p className="mt-0.5 font-serif text-[14px] italic text-ink-faint">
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
              <Link
                href={`/livro/${readingNow.book.slug}`}
                className="group block focus-visible:outline-none"
              >
                <PageCard
                  as="section"
                  dogEar
                  stack
                  className="relative transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ink"
                >
                  <MarginNote
                    arrow="down-left"
                    className="absolute -top-9 right-4"
                  >
                    marcador aqui
                  </MarginNote>
                  <ChapterLabel className="text-ink">Lendo agora</ChapterLabel>
                  <div className="mt-4 flex flex-col items-start gap-4">
                    <BookCover
                      title={readingNow.book.title}
                      coverUrl={readingNow.book.coverUrl}
                      author={readingNow.book.authors[0]}
                      size="lg"
                      priority
                    />
                    <div className="w-full min-w-0">
                      <h2 className="font-serif text-xl font-normal leading-snug text-ink-strong transition-colors group-hover:text-ink">
                        {readingNow.book.title}
                      </h2>
                      {readingNow.book.authors.length > 0 && (
                        <p className="mt-1 text-sm text-ink-soft">
                          {readingNow.book.authors.join(", ")}
                        </p>
                      )}
                      {readingNow.currentChapter != null && (
                        <p className="mt-1 font-serif text-xs italic text-ink-faint">
                          Capítulo {readingNow.currentChapter}
                        </p>
                      )}

                      <ReadingProgress
                        current={readingNow.currentPage}
                        total={
                          readingNow.totalPagesOverride ??
                          readingNow.book.pageCount
                        }
                        className="mt-5"
                      />
                    </div>
                  </div>
                </PageCard>
              </Link>
            )}

            <section>
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <h2>
                  <ChapterLabel as="span">Clubes de que participa</ChapterLabel>
                </h2>
                <span className="text-xs tabular-nums text-ink-faint">
                  {visibleMemberships.length}
                </span>
              </div>

              {visibleMemberships.length === 0 ? (
                <p className="mt-4 text-sm text-ink-soft">
                  Nenhum clube listado.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-rule">
                  {visibleMemberships.slice(0, 10).map(({ id, club }) => {
                    const currentBook = club.books[0]?.book;
                    return (
                      <li key={id}>
                        <Link
                          href={`/c/${club.slug}`}
                          prefetch={false}
                          className="group flex items-center justify-between gap-3 py-3 transition-colors"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar
                              src={club.avatarUrl}
                              alt={club.name}
                              fallback={club.name}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate font-serif text-base text-ink-strong transition-colors group-hover:text-ink">
                                  {club.name}
                                </p>
                                {club.privacy === "PRIVATE" && (
                                  <Badge variant="default">Privado</Badge>
                                )}
                                {club.privacy === "RESTRICTED" && (
                                  <Badge variant="default">Restrito</Badge>
                                )}
                              </div>
                              <p className="mt-0.5 flex flex-wrap items-center gap-1 font-serif text-[14px] italic text-ink-faint">
                                {currentBook ? (
                                  <span>
                                    lendo{" "}
                                    <span className="not-italic text-ink-soft">
                                      {currentBook.title}
                                    </span>{" "}
                                    ·
                                  </span>
                                ) : (
                                  <span>sem leitura atual ·</span>
                                )}
                                <span className="inline-flex items-center gap-1">
                                  <Users className="h-3 w-3" aria-hidden="true" />
                                  <span className="tabular-nums">
                                    {club.memberCount}
                                  </span>{" "}
                                  {club.memberCount === 1 ? "leitor" : "leitores"}
                                </span>
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </aside>

          {/* Coluna Principal: Estante de Leitura */}
          <section className="lg:col-span-8">
            <div className="flex items-end justify-between border-b border-rule pb-3">
              <div>
                <ChapterLabel>A estante</ChapterLabel>
                <h2 className="font-serif text-2xl font-normal">
                  Estante de leitura
                </h2>
              </div>
              {canViewShelf && (
                <span className="font-serif text-[14px] italic text-ink-faint">
                  {shelfBooks.length}{" "}
                  {shelfBooks.length === 1 ? "título" : "títulos"}
                </span>
              )}
            </div>

            {isOwner && (
              <div className="mt-4">
                <BookSearchCombobox placeholder="Buscar livro por título, autor ou ISBN para adicionar à estante..." />
              </div>
            )}

            {!canViewShelf ? (
              <PageCard
                className="mt-6 bg-paper-shade text-center"
                padding="lg"
              >
                <p className="font-serif text-lg text-ink-strong">
                  Estante privada
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  Este leitor optou por manter sua estante visível apenas para
                  si.
                </p>
              </PageCard>
            ) : shelfBooks.length === 0 ? (
              <PageCard stack className="mt-6 text-center" padding="lg">
                <p className="font-serif text-lg text-ink-strong">
                  Estante ainda vazia
                </p>
                <p className="mt-1 text-sm text-ink-soft">
                  {isOwner
                    ? "Adicione livros à sua estante ao participar de um clube."
                    : "Nenhum livro registrado na estante ainda."}
                </p>
              </PageCard>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {shelfBooks.map((item) => {
                  const badge = STATUS_BADGE[item.status] ?? {
                    label: item.status,
                    variant: "default" as const,
                  };

                  return (
                    <Link
                      key={item.id}
                      href={`/livro/${item.book.slug}`}
                      className="group block focus-visible:outline-none"
                    >
                      <PageCard
                        padding="sm"
                        dogEar
                        stack
                        className="flex h-full gap-4 transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ink"
                      >
                        <BookCover
                          title={item.book.title}
                          coverUrl={item.book.coverUrl}
                          author={item.book.authors[0]}
                          size="sm"
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                            <h3 className="mt-2 line-clamp-2 font-serif text-base font-normal leading-snug text-ink-strong transition-colors group-hover:text-ink">
                              {item.book.title}
                            </h3>
                            {item.book.authors.length > 0 && (
                              <p className="mt-0.5 truncate text-xs text-ink-soft">
                                {item.book.authors[0]}
                              </p>
                            )}
                          </div>

                          {item.status === "READING" && (
                            <ReadingProgress
                              current={item.currentPage}
                              total={
                                item.totalPagesOverride ?? item.book.pageCount
                              }
                              className="mt-3"
                            />
                          )}
                        </div>
                      </PageCard>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </MarginRule>
    </main>
  );
}

export default function UserProfilePage(props: Props) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="h-44 animate-pulse border border-rule bg-paper-raised" />
        </main>
      }
    >
      <ProfileContent {...props} />
    </Suspense>
  );
}
