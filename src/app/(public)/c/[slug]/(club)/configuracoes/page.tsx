import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClubSettingsForm } from "@/components/clubs/ClubSettingsForm";
import { getCurrentUser } from "@/lib/session";
import {
  canDeleteOrTransferClub,
  canManageSettings,
} from "@/modules/clubs/club.policy";
import { getClubContext } from "@/modules/clubs/club.queries";

async function ClubSettingsContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const { club, membership } = await getClubContext(slug, user?.id);

  if (!club || !canManageSettings(membership)) {
    notFound();
  }

  return (
    <ClubSettingsForm
      club={{
        id: club.id,
        slug: club.slug,
        name: club.name,
        description: club.description,
        rules: club.rules,
        avatarUrl: club.avatarUrl,
        privacy: club.privacy,
      }}
      canDelete={canDeleteOrTransferClub(membership)}
    />
  );
}

export default function ClubSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse border border-rule bg-paper-raised" />
      }
    >
      <ClubSettingsContent params={params} />
    </Suspense>
  );
}
