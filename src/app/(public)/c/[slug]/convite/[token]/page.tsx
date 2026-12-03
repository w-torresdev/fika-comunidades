import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AcceptInviteCard } from "@/components/clubs/AcceptInviteCard";
import { MarginRule } from "@/components/ui/MarginRule";
import { getCurrentUser } from "@/lib/session";
import { getInviteByToken } from "@/modules/clubs/club.queries";

export const metadata: Metadata = {
  title: "Convite para Clube | Fika",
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

async function ClubInviteContent({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  const [user, invite] = await Promise.all([
    getCurrentUser(),
    getInviteByToken(token),
  ]);

  if (!invite || invite.club.deletedAt !== null || invite.club.slug !== slug) {
    notFound();
  }

  let invalidReason: string | null = null;
  if (invite.revokedAt !== null) {
    invalidReason = "Este convite foi revogado.";
  } else if (invite.expiresAt && invite.expiresAt < new Date()) {
    invalidReason = "Este convite expirou.";
  } else if (invite.maxUses !== null && invite.usesCount >= invite.maxUses) {
    invalidReason = "Este convite atingiu o limite de usos.";
  }

  // Zero-Leak: não serializa nome, descrição ou contagem do clube privado se o convite for inválido
  return (
    <AcceptInviteCard
      token={token}
      clubSlug={invite.club.slug}
      clubName={invalidReason ? null : invite.club.name}
      clubDescription={invalidReason ? null : invite.club.description}
      memberCount={invalidReason ? null : invite.club.memberCount}
      isLoggedIn={Boolean(user)}
      invalidReason={invalidReason}
    />
  );
}

export default function ClubInvitePage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <MarginRule>
        <Suspense
          fallback={
            <div className="h-56 animate-pulse border border-rule bg-paper-raised" />
          }
        >
          <ClubInviteContent params={params} />
        </Suspense>
      </MarginRule>
    </main>
  );
}
