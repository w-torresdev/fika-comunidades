"use client";

import type { ClubPrivacy, ClubRole, MembershipStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { joinClubAction, leaveClubAction } from "@/modules/clubs/club.actions";

interface ClubMembershipButtonProps {
  clubId: string;
  clubSlug: string;
  privacy: ClubPrivacy;
  isLoggedIn: boolean;
  membership: {
    role: ClubRole;
    status: MembershipStatus;
  } | null;
}

export function ClubMembershipButton({
  clubId,
  clubSlug,
  privacy,
  isLoggedIn,
  membership,
}: ClubMembershipButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!isLoggedIn) {
    if (privacy === "PRIVATE") return null;
    return (
      <Link
        href={`/entrar?callbackUrl=${encodeURIComponent(`/c/${clubSlug}`)}`}
        className={buttonClasses("primary", "sm")}
      >
        Entrar para participar
      </Link>
    );
  }

  if (membership?.status === "BANNED") {
    return (
      <span className="text-xs font-medium text-margin">Acesso suspenso</span>
    );
  }

  if (membership?.status === "PENDING") {
    return (
      <Button variant="outline" size="sm" disabled>
        Solicitação pendente
      </Button>
    );
  }

  if (membership?.status === "ACTIVE") {
    if (membership.role === "OWNER") {
      return null;
    }
    return (
      <div className="flex flex-col items-end gap-1">
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const res = await leaveClubAction(clubId);
              if (!res.ok) setError(res.error);
              else router.refresh();
            });
          }}
        >
          {isPending ? "Saindo..." : "Sair do clube"}
        </Button>
        {error && (
          <span role="alert" className="text-xs text-margin">
            {error}
          </span>
        )}
      </div>
    );
  }

  if (privacy === "PRIVATE") {
    return null;
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="primary"
        size="sm"
        disabled={isPending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await joinClubAction(clubId);
            if (!res.ok) setError(res.error);
            else router.refresh();
          });
        }}
      >
        {isPending
          ? "Enviando..."
          : privacy === "RESTRICTED"
            ? "Solicitar entrada"
            : "Participar do clube"}
      </Button>
      {error && (
        <span role="alert" className="text-xs text-margin">
          {error}
        </span>
      )}
    </div>
  );
}
