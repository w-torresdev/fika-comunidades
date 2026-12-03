import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClubShelfManager } from "@/components/clubs/ClubShelfManager";
import { getCurrentUser } from "@/lib/session";
import { canManageShelf, canViewClub } from "@/modules/clubs/club.policy";
import { getClubContext, getClubShelf } from "@/modules/clubs/club.queries";

async function ClubShelfContent({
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

  const shelf = await getClubShelf(club.id, club.privacy === "PRIVATE");

  return (
    <ClubShelfManager
      clubId={club.id}
      canManage={canManageShelf(membership)}
      current={shelf.current}
      wishlist={shelf.wishlist}
      completed={shelf.completed}
    />
  );
}

export default function ClubShelfPage({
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
      <ClubShelfContent params={params} />
    </Suspense>
  );
}
