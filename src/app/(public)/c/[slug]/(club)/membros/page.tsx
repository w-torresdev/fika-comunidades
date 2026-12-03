import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClubMembersManager } from "@/components/clubs/ClubMembersManager";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { PageCard } from "@/components/ui/PageCard";
import { getCurrentUser } from "@/lib/session";
import {
  canManageInvites,
  canManageRoles,
  canReviewJoinRequests,
  canViewClub,
  canViewMembers,
} from "@/modules/clubs/club.policy";
import {
  getClubContext,
  getClubInvites,
  getClubMembers,
} from "@/modules/clubs/club.queries";

async function ClubMembersContent({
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

  if (!canViewMembers(club, membership)) {
    return (
      <PageCard padding="lg">
        <ChapterLabel>Lista reservada</ChapterLabel>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          A lista de participantes deste clube restrito é visível apenas para
          membros ativos.
        </p>
      </PageCard>
    );
  }

  const reviewRequests = canReviewJoinRequests(membership);
  const manageRoles = canManageRoles(membership);
  const manageInvites = canManageInvites(membership);

  const [members, invites] = await Promise.all([
    getClubMembers(club.id),
    manageInvites ? getClubInvites(club.id) : Promise.resolve([]),
  ]);

  return (
    <ClubMembersManager
      clubId={club.id}
      clubSlug={club.slug}
      actorRole={membership?.role ?? null}
      canReviewRequests={reviewRequests}
      canManageRoles={manageRoles}
      canManageInvites={manageInvites}
      members={members}
      invites={invites}
    />
  );
}

export default function ClubMembersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse border border-rule bg-paper-raised" />
      }
    >
      <ClubMembersContent params={params} />
    </Suspense>
  );
}
