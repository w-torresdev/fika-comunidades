import type { ClubPrivacy, ClubRole, MembershipStatus } from "@prisma/client";

export interface PolicyClub {
  privacy: ClubPrivacy;
  deletedAt: Date | null;
}

export interface PolicyMembership {
  role: ClubRole;
  status: MembershipStatus;
}

const MODERATOR_ROLES: ReadonlySet<ClubRole> = new Set([
  "OWNER",
  "ADMIN",
  "MODERATOR",
]);

const ADMIN_ROLES: ReadonlySet<ClubRole> = new Set(["OWNER", "ADMIN"]);

export function isActiveMember(
  membership: PolicyMembership | null | undefined,
): membership is PolicyMembership {
  return membership?.status === "ACTIVE";
}

export function canViewClub(
  club: PolicyClub,
  membership: PolicyMembership | null | undefined,
): boolean {
  if (club.deletedAt !== null) {
    return false;
  }
  if (club.privacy === "PRIVATE") {
    return isActiveMember(membership);
  }
  return true;
}

export function canViewMembers(
  club: PolicyClub,
  membership: PolicyMembership | null | undefined,
): boolean {
  if (!canViewClub(club, membership)) {
    return false;
  }
  if (club.privacy === "PUBLIC") {
    return true;
  }
  return isActiveMember(membership);
}

export function canPost(
  club: PolicyClub,
  membership: PolicyMembership | null | undefined,
): boolean {
  if (club.deletedAt !== null) {
    return false;
  }
  return isActiveMember(membership);
}

export function canModerate(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && MODERATOR_ROLES.has(membership.role);
}

/**
 * PRD §4.1: MODERATOR, ADMIN e OWNER podem aprovar/rejeitar solicitações pendentes.
 */
export function canReviewJoinRequests(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && MODERATOR_ROLES.has(membership.role);
}

/**
 * PRD §4.1: Apenas ADMIN e OWNER gerenciam cargos de membros.
 */
export function canManageRoles(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && ADMIN_ROLES.has(membership.role);
}

/**
 * Visibilidade do painel de gestão em /membros (solicitações ou moderação).
 */
export function canManageMembers(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && MODERATOR_ROLES.has(membership.role);
}

/**
 * PRD §4.1: Apenas ADMIN e OWNER editam privacidade, slug e configurações do clube.
 */
export function canManageSettings(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && ADMIN_ROLES.has(membership.role);
}

/**
 * PRD §4.1: MODERATOR, ADMIN e OWNER podem gerar e revogar links de convite.
 */
export function canManageInvites(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && MODERATOR_ROLES.has(membership.role);
}

/**
 * PRD §4.1: MODERATOR, ADMIN e OWNER podem gerenciar a estante do clube.
 */
export function canManageShelf(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && MODERATOR_ROLES.has(membership.role);
}

/**
 * PRD §4.1: Apenas OWNER pode transferir propriedade ou excluir o clube.
 */
export function canDeleteOrTransferClub(
  membership: PolicyMembership | null | undefined,
): boolean {
  return isActiveMember(membership) && membership.role === "OWNER";
}

export function canTransferOwnership(
  actor: PolicyMembership | null | undefined,
  target: PolicyMembership | null | undefined,
): boolean {
  if (!canDeleteOrTransferClub(actor) || !isActiveMember(target)) {
    return false;
  }
  return target.role !== "OWNER";
}

export function canChangeRole(
  actor: PolicyMembership | null | undefined,
  target: PolicyMembership,
  newRole: ClubRole,
): boolean {
  if (!isActiveMember(actor) || target.status !== "ACTIVE") {
    return false;
  }
  if (newRole === "OWNER" || target.role === "OWNER") {
    return false; // Transferência de posse usa canTransferOwnership
  }
  if (target.role === newRole) {
    return false;
  }
  if (actor.role === "OWNER") {
    return true;
  }
  if (actor.role === "ADMIN") {
    const targetIsManageable =
      target.role === "MEMBER" || target.role === "MODERATOR";
    const newRoleIsAllowed = newRole === "MEMBER" || newRole === "MODERATOR";
    return targetIsManageable && newRoleIsAllowed;
  }
  return false;
}

export function canKickOrBan(
  actor: PolicyMembership | null | undefined,
  target: PolicyMembership,
): boolean {
  if (!isActiveMember(actor) || target.status === "BANNED") {
    return false;
  }
  if (target.role === "OWNER") {
    return false;
  }
  if (actor.role === "OWNER") {
    return true;
  }
  if (actor.role === "ADMIN") {
    return target.role === "MEMBER" || target.role === "MODERATOR";
  }
  if (actor.role === "MODERATOR") {
    return target.role === "MEMBER";
  }
  return false;
}
