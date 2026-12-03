import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { ClubMembershipButton } from "@/components/clubs/ClubMembershipButton";
import { ClubNavTabs } from "@/components/clubs/ClubNavTabs";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { BookCover } from "@/components/ui/BookCover";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";
import { MarginNote } from "@/components/ui/MarginNote";
import { MarginRule } from "@/components/ui/MarginRule";
import { PageCard } from "@/components/ui/PageCard";
import { getCurrentUser } from "@/lib/session";
import { canManageSettings, canViewClub } from "@/modules/clubs/club.policy";
import {
  getClubContext,
  getPublicClubMetadata,
} from "@/modules/clubs/club.queries";

interface ClubLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

const PRIVACY_LABEL = {
  PUBLIC: "Público",
  RESTRICTED: "Restrito · aprovação",
  PRIVATE: "Privado",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = await getPublicClubMetadata(slug);

  if (meta.kind === "PRIVATE_OR_MISSING") {
    return {
      title: "Clube de leitura | Fika",
      robots: {
        index: false,
        follow: false,
        nocache: true,
        googleBot: {
          index: false,
          follow: false,
          noarchive: true,
          noimageindex: true,
        },
      },
    };
  }

  const description =
    meta.club.description ??
    `Participe das leituras e discussões sem spoilers do clube ${meta.club.name} no Fika.`;

  return {
    title: `${meta.club.name} | Fika`,
    description,
    alternates: {
      canonical: `/c/${meta.club.slug}`,
    },
    openGraph: {
      title: `${meta.club.name} | Fika`,
      description,
      type: "website",
      ...(meta.club.coverUrl ? { images: [{ url: meta.club.coverUrl }] } : {}),
    },
    robots: { index: true, follow: true },
  };
}

async function ClubLayoutContent({ children, params }: ClubLayoutProps) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const { club, membership, currentBook, redirectToSlug } =
    await getClubContext(slug, user?.id);

  if (redirectToSlug) {
    permanentRedirect(`/c/${redirectToSlug}`);
  }

  if (!club || !canViewClub(club, membership)) {
    notFound();
  }

  const showSettings = canManageSettings(membership);

  const tabs = [
    { href: `/c/${club.slug}`, label: "Discussões", exact: true },
    { href: `/c/${club.slug}/estante`, label: "Estante" },
    { href: `/c/${club.slug}/membros`, label: "Membros" },
    ...(showSettings
      ? [{ href: `/c/${club.slug}/configuracoes`, label: "Configurações" }]
      : []),
  ];

  return (
    <div className="space-y-8">
      <div
        className={`grid items-start gap-6 lg:grid-cols-12 ${currentBook ? "lg:pt-9" : ""}`}
      >
        <PageCard
          padding="lg"
          stack
          className={currentBook ? "lg:col-span-8" : "lg:col-span-12"}
        >
          <div className="flex flex-col gap-6">
            {/* Identidade do Clube (Avatar + Nome + Descrição + Participação) */}
            <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
              <Avatar
                src={club.avatarUrl}
                alt={club.name}
                fallback={club.name}
                size="lg"
              />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <ChapterLabel>Clube de leitura</ChapterLabel>
                  <Badge
                    variant={club.privacy === "PUBLIC" ? "ink" : "default"}
                  >
                    {PRIVACY_LABEL[club.privacy]}
                  </Badge>
                </div>

                <h1 className="font-serif text-3xl font-normal tracking-tight text-ink-strong sm:text-4xl">
                  {club.name}
                </h1>

                {club.description && (
                  <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {club.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Footnote n={1}>
                    <span className="tabular-nums">{club.memberCount}</span>{" "}
                    {club.memberCount === 1 ? "leitor" : "leitores"}
                  </Footnote>

                  <ClubMembershipButton
                    clubId={club.id}
                    clubSlug={club.slug}
                    privacy={club.privacy}
                    isLoggedIn={Boolean(user)}
                    membership={
                      membership
                        ? { role: membership.role, status: membership.status }
                        : null
                    }
                  />
                </div>
              </div>
            </div>

          </div>

          <ClubNavTabs tabs={tabs} />
        </PageCard>

        {/* Caderno coletivo: card próprio, clicável, com a nota ancorada nele */}
        {currentBook && (
          <div className="relative lg:col-span-4">
            {club.privacy !== "PRIVATE" && (
              <MarginNote
                arrow="down-left"
                className="absolute -top-9 right-4 z-10 max-lg:hidden"
              >
                caderno coletivo
              </MarginNote>
            )}
            <Link
              href={`/livro/${currentBook.book.slug}`}
              className="group block focus-visible:outline-none"
            >
              <PageCard
                as="article"
                padding="md"
                dogEar
                stack
                className="transition group-hover:-translate-y-0.5 group-focus-visible:ring-2 group-focus-visible:ring-ink"
              >
                <ChapterLabel className="text-ink">Lendo agora</ChapterLabel>
                <div className="mt-3 flex items-center gap-3.5">
                  <BookCover
                    title={currentBook.book.title}
                    coverUrl={currentBook.book.coverUrl}
                    author={currentBook.book.authors[0]}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-lg font-normal leading-snug text-ink-strong transition-colors group-hover:text-ink">
                      {currentBook.book.title}
                    </p>
                    {currentBook.book.authors.length > 0 && (
                      <p className="mt-1 truncate text-xs text-ink-soft">
                        {currentBook.book.authors.join(", ")}
                      </p>
                    )}
                    {currentBook.book.pageCount && (
                      <Footnote className="mt-2 block">
                        <span className="tabular-nums">
                          {currentBook.book.pageCount}
                        </span>{" "}
                        páginas
                      </Footnote>
                    )}
                  </div>
                </div>
              </PageCard>
            </Link>
          </div>
        )}
      </div>

      {children}
    </div>
  );
}

export default function ClubLayout({ children, params }: ClubLayoutProps) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <MarginRule>
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-48 animate-pulse border border-rule bg-paper-raised" />
              <div className="h-64 animate-pulse border border-rule bg-paper-raised" />
            </div>
          }
        >
          <ClubLayoutContent params={params}>{children}</ClubLayoutContent>
        </Suspense>
      </MarginRule>
    </main>
  );
}
