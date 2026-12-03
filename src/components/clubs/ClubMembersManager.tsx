"use client";

import type { ClubRole, MembershipStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { FormError } from "@/components/ui/FormError";
import { Input } from "@/components/ui/Input";
import { PageCard } from "@/components/ui/PageCard";
import {
  approveMemberAction,
  banMemberAction,
  changeMemberRoleAction,
  createInviteLinkAction,
  rejectMemberAction,
  revokeInviteAction,
  transferClubOwnershipAction,
} from "@/modules/clubs/club.actions";

interface MemberItem {
  id: string;
  userId: string;
  role: ClubRole;
  status: MembershipStatus;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
  };
}

interface InviteItem {
  id: string;
  token: string;
  usesCount: number;
  maxUses: number | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
}

interface ClubMembersManagerProps {
  clubId: string;
  clubSlug: string;
  actorRole: ClubRole | null;
  canReviewRequests: boolean;
  canManageRoles: boolean;
  canManageInvites: boolean;
  members: MemberItem[];
  invites: InviteItem[];
}

const ROLE_LABELS: Record<ClubRole, string> = {
  OWNER: "Fundador",
  ADMIN: "Admin",
  MODERATOR: "Moderador",
  MEMBER: "Membro",
};

export function ClubMembersManager({
  clubId,
  clubSlug,
  actorRole,
  canReviewRequests,
  canManageRoles,
  canManageInvites,
  members,
  invites,
}: ClubMembersManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [maxUsesInput, setMaxUsesInput] = useState("");
  const [expiresDaysInput, setExpiresDaysInput] = useState("7");
  const [confirmTransferUserId, setConfirmTransferUserId] = useState<
    string | null
  >(null);

  const pendingMembers = members.filter((m) => m.status === "PENDING");
  const activeMembers = members.filter((m) => m.status === "ACTIVE");

  function runAction(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Erro ao executar ação.");
      else {
        setConfirmTransferUserId(null);
        router.refresh();
      }
    });
  }

  function handleCreateInvite(e: React.FormEvent) {
    e.preventDefault();
    const parsedMax = maxUsesInput.trim() ? Number(maxUsesInput) : null;
    const parsedDays = expiresDaysInput.trim()
      ? Number(expiresDaysInput)
      : null;

    runAction(() =>
      createInviteLinkAction(clubId, {
        maxUses: parsedMax && parsedMax > 0 ? parsedMax : null,
        expiresInDays: parsedDays && parsedDays > 0 ? parsedDays : null,
      }),
    );
  }

  function canActorBanTarget(targetRole: ClubRole): boolean {
    if (targetRole === "OWNER") return false;
    if (actorRole === "OWNER") return true;
    if (actorRole === "ADMIN") {
      return targetRole === "MEMBER" || targetRole === "MODERATOR";
    }
    if (actorRole === "MODERATOR") {
      return targetRole === "MEMBER";
    }
    return false;
  }

  return (
    <div className="space-y-8">
      {error && <FormError>{error}</FormError>}

      {canManageInvites && (
        <PageCard padding="md" stack>
          <ChapterLabel>Convites de leitura</ChapterLabel>
          <h2 className="mt-1 font-serif text-xl font-normal text-ink-strong">
            Links de acesso ao clube
          </h2>

          <form
            onSubmit={handleCreateInvite}
            className="mt-4 grid gap-3 sm:grid-cols-3 sm:items-end"
          >
            <div>
              <label
                htmlFor="invite-max-uses"
                className="mb-1 block text-xs font-medium text-ink-soft"
              >
                Limite de usos (opcional)
              </label>
              <Input
                id="invite-max-uses"
                type="number"
                min={1}
                max={10000}
                value={maxUsesInput}
                onChange={(e) => setMaxUsesInput(e.target.value)}
                placeholder="Ilimitado"
              />
            </div>

            <div>
              <label
                htmlFor="invite-expires-days"
                className="mb-1 block text-xs font-medium text-ink-soft"
              >
                Expira em (dias)
              </label>
              <Input
                id="invite-expires-days"
                type="number"
                min={1}
                max={365}
                value={expiresDaysInput}
                onChange={(e) => setExpiresDaysInput(e.target.value)}
                placeholder="Sem prazo"
              />
            </div>

            <Button type="submit" variant="primary" disabled={isPending}>
              Gerar novo convite
            </Button>
          </form>

          {invites.length > 0 && (
            <div className="mt-5 divide-y divide-rule border-t border-rule">
              {invites.map((invite) => {
                const now = new Date();
                const isRevoked = invite.revokedAt !== null;
                const isExpired = Boolean(
                  invite.expiresAt && new Date(invite.expiresAt) < now,
                );
                const isExhausted =
                  invite.maxUses !== null &&
                  invite.usesCount >= invite.maxUses;
                const isInactive = isRevoked || isExpired || isExhausted;
                const invitePath = `/c/${clubSlug}/convite/${invite.token}`;

                return (
                  <div
                    key={invite.id}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-xs font-medium text-ink-strong">
                          {invitePath}
                        </span>
                        {isRevoked ? (
                          <Badge variant="margin">Revogado</Badge>
                        ) : isExpired ? (
                          <Badge variant="default">Expirado</Badge>
                        ) : isExhausted ? (
                          <Badge variant="default">Esgotado</Badge>
                        ) : (
                          <Badge variant="ink">Ativo</Badge>
                        )}
                      </div>
                      <div className="text-xs text-ink-faint tabular-nums">
                        Usos: {invite.usesCount}
                        {invite.maxUses
                          ? ` / ${invite.maxUses}`
                          : " (ilimitado)"}
                        {invite.expiresAt
                          ? ` · válido até ${new Intl.DateTimeFormat("pt-BR").format(new Date(invite.expiresAt))}`
                          : ""}
                      </div>
                    </div>
                    {!isInactive && (
                      <div className="flex shrink-0 gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            navigator.clipboard?.writeText(
                              `${window.location.origin}${invitePath}`,
                            );
                            setCopiedToken(invite.token);
                            setTimeout(() => setCopiedToken(null), 2000);
                          }}
                        >
                          {copiedToken === invite.token ? "Copiado" : "Copiar"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="danger"
                          disabled={isPending}
                          onClick={() =>
                            runAction(() =>
                              revokeInviteAction(clubId, invite.id),
                            )
                          }
                        >
                          Revogar
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </PageCard>
      )}

      {canReviewRequests && pendingMembers.length > 0 && (
        <PageCard padding="md">
          <ChapterLabel>Fila de aprovação</ChapterLabel>
          <h2 className="mt-1 font-serif text-xl font-normal text-ink-strong">
            Solicitações pendentes (
            <span className="tabular-nums">{pendingMembers.length}</span>)
          </h2>
          <div className="mt-4 divide-y divide-rule border-t border-rule">
            {pendingMembers.map((member) => {
              const displayName =
                member.user.name ?? member.user.username ?? "Leitor";
              return (
                <div
                  key={member.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={member.user.image}
                      alt={displayName}
                      fallback={displayName}
                      size="sm"
                    />
                    <div>
                      <div className="text-sm font-medium text-ink-strong">
                        {displayName}
                      </div>
                      {member.user.username && (
                        <div className="text-xs text-ink-faint">
                          @{member.user.username}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ink"
                      disabled={isPending}
                      onClick={() =>
                        runAction(() =>
                          approveMemberAction(clubId, member.userId),
                        )
                      }
                    >
                      Aprovar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        runAction(() =>
                          rejectMemberAction(clubId, member.userId),
                        )
                      }
                    >
                      Recusar
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </PageCard>
      )}

      <PageCard padding="md">
        <ChapterLabel>Comunidade</ChapterLabel>
        <h2 className="mt-1 font-serif text-xl font-normal text-ink-strong">
          Leitores ativos (
          <span className="tabular-nums">{activeMembers.length}</span>)
        </h2>

        <div className="mt-4 divide-y divide-rule border-t border-rule">
          {activeMembers.map((member) => {
            const displayName =
              member.user.name ?? member.user.username ?? "Leitor";
            const canBan = canActorBanTarget(member.role);
            const canEditRoles =
              canManageRoles &&
              member.role !== "OWNER" &&
              (actorRole === "OWNER" ||
                (actorRole === "ADMIN" &&
                  (member.role === "MEMBER" || member.role === "MODERATOR")));
            const canTransfer =
              actorRole === "OWNER" && member.role !== "OWNER";

            return (
              <div
                key={member.id}
                className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
              >
                {member.user.username ? (
                  <Link
                    href={`/u/${member.user.username}`}
                    className="group flex items-center gap-3"
                  >
                    <Avatar
                      src={member.user.image}
                      alt={displayName}
                      fallback={displayName}
                      size="sm"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-ink-strong transition-colors group-hover:text-ink">
                          {displayName}
                        </span>
                        <Badge
                          variant={member.role === "OWNER" ? "ink" : "default"}
                        >
                          {ROLE_LABELS[member.role]}
                        </Badge>
                      </div>
                      <div className="text-xs text-ink-faint">
                        @{member.user.username}
                      </div>
                    </div>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={member.user.image}
                      alt={displayName}
                      fallback={displayName}
                      size="sm"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-ink-strong">
                        {displayName}
                      </span>
                      <Badge
                        variant={member.role === "OWNER" ? "ink" : "default"}
                      >
                        {ROLE_LABELS[member.role]}
                      </Badge>
                    </div>
                  </div>
                )}

                {(canEditRoles || canBan || canTransfer) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {canEditRoles && member.role === "MEMBER" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() =>
                          runAction(() =>
                            changeMemberRoleAction(
                              clubId,
                              member.userId,
                              "MODERATOR",
                            ),
                          )
                        }
                      >
                        Tornar moderador
                      </Button>
                    )}
                    {canEditRoles && member.role === "MODERATOR" && (
                      <>
                        {actorRole === "OWNER" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() =>
                              runAction(() =>
                                changeMemberRoleAction(
                                  clubId,
                                  member.userId,
                                  "ADMIN",
                                ),
                              )
                            }
                          >
                            Tornar admin
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() =>
                            runAction(() =>
                              changeMemberRoleAction(
                                clubId,
                                member.userId,
                                "MEMBER",
                              ),
                            )
                          }
                        >
                          Rebaixar a membro
                        </Button>
                      </>
                    )}
                    {canEditRoles &&
                      actorRole === "OWNER" &&
                      member.role === "ADMIN" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() =>
                            runAction(() =>
                              changeMemberRoleAction(
                                clubId,
                                member.userId,
                                "MODERATOR",
                              ),
                            )
                          }
                        >
                          Rebaixar a moderador
                        </Button>
                      )}

                    {canTransfer &&
                      (confirmTransferUserId === member.userId ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="ink"
                            disabled={isPending}
                            onClick={() =>
                              runAction(() =>
                                transferClubOwnershipAction(
                                  clubId,
                                  member.userId,
                                ),
                              )
                            }
                          >
                            Confirmar posse
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isPending}
                            onClick={() => setConfirmTransferUserId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={isPending}
                          onClick={() =>
                            setConfirmTransferUserId(member.userId)
                          }
                        >
                          Transferir posse
                        </Button>
                      ))}

                    {canBan && (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={isPending}
                        onClick={() =>
                          runAction(() =>
                            banMemberAction(clubId, member.userId),
                          )
                        }
                      >
                        Banir
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </PageCard>
    </div>
  );
}
