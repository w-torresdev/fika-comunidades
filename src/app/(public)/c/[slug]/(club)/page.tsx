import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { PageCard } from "@/components/ui/PageCard";
import { getCurrentUser } from "@/lib/session";
import { canViewClub } from "@/modules/clubs/club.policy";
import { getClubContext } from "@/modules/clubs/club.queries";

async function ClubFeedContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const { club, membership } = await getClubContext(slug, user?.id);

  if (!club || !canViewClub(club, membership)) {
    notFound();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div
        className={`space-y-6 ${club.rules ? "lg:col-span-8" : "lg:col-span-12"}`}
      >
        <PageCard padding="lg">
          <div className="space-y-2">
            <ChapterLabel>Caderno de discussões</ChapterLabel>
            <h2 className="font-serif text-2xl font-normal text-ink-strong">
              Nenhuma anotação publicada ainda
            </h2>
            <p className="text-sm leading-relaxed text-ink-soft">
              As conversas por capítulo com trava de spoilers automática no
              servidor chegam na próxima etapa. Enquanto isso, explore a{" "}
              <Link
                href={`/c/${club.slug}/estante`}
                className="text-ink underline decoration-rule underline-offset-4 hover:decoration-ink"
              >
                estante coletiva
              </Link>{" "}
              do clube.
            </p>
          </div>
        </PageCard>
      </div>

      {club.rules && (
        <aside className="space-y-6 lg:col-span-4">
          <PageCard padding="md">
            <ChapterLabel>Combinados da margem</ChapterLabel>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
              {club.rules}
            </p>
          </PageCard>
        </aside>
      )}
    </div>
  );
}

export default function ClubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-52 animate-pulse border border-rule bg-paper-raised" />
      }
    >
      <ClubFeedContent params={params} />
    </Suspense>
  );
}
