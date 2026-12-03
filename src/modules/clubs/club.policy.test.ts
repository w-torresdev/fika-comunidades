import { describe, expect, it } from "vitest";
import {
  canChangeRole,
  canDeleteOrTransferClub,
  canKickOrBan,
  canManageInvites,
  canManageMembers,
  canManageRoles,
  canManageSettings,
  canManageShelf,
  canModerate,
  canPost,
  canReviewJoinRequests,
  canTransferOwnership,
  canViewClub,
  canViewMembers,
} from "./club.policy";

describe("club.policy", () => {
  const publicClub = { privacy: "PUBLIC" as const, deletedAt: null };
  const restrictedClub = { privacy: "RESTRICTED" as const, deletedAt: null };
  const privateClub = { privacy: "PRIVATE" as const, deletedAt: null };
  const deletedClub = { privacy: "PUBLIC" as const, deletedAt: new Date() };

  const owner = { role: "OWNER" as const, status: "ACTIVE" as const };
  const admin = { role: "ADMIN" as const, status: "ACTIVE" as const };
  const mod = { role: "MODERATOR" as const, status: "ACTIVE" as const };
  const member = { role: "MEMBER" as const, status: "ACTIVE" as const };
  const pending = { role: "MEMBER" as const, status: "PENDING" as const };
  const banned = { role: "MEMBER" as const, status: "BANNED" as const };

  it("enforces privacy on canViewClub", () => {
    expect(canViewClub(publicClub, null)).toBe(true);
    expect(canViewClub(restrictedClub, null)).toBe(true);
    expect(canViewClub(privateClub, null)).toBe(false);
    expect(canViewClub(privateClub, pending)).toBe(false);
    expect(canViewClub(privateClub, banned)).toBe(false);
    expect(canViewClub(privateClub, member)).toBe(true);
    expect(canViewClub(deletedClub, owner)).toBe(false);
  });

  it("enforces member visibility", () => {
    expect(canViewMembers(publicClub, null)).toBe(true);
    expect(canViewMembers(restrictedClub, null)).toBe(false);
    expect(canViewMembers(restrictedClub, pending)).toBe(false);
    expect(canViewMembers(restrictedClub, member)).toBe(true);
    expect(canViewMembers(privateClub, null)).toBe(false);
    expect(canViewMembers(privateClub, member)).toBe(true);
  });

  it("requires active membership to post", () => {
    expect(canPost(publicClub, null)).toBe(false);
    expect(canPost(publicClub, pending)).toBe(false);
    expect(canPost(publicClub, banned)).toBe(false);
    expect(canPost(publicClub, member)).toBe(true);
    expect(canPost(deletedClub, member)).toBe(false);
  });

  it("matches PRD §4.1 RBAC matrix for moderator, admin, and owner", () => {
    expect(canModerate(member)).toBe(false);
    expect(canModerate(mod)).toBe(true);
    expect(canModerate(admin)).toBe(true);
    expect(canModerate(owner)).toBe(true);

    // MODERATOR pode revisar solicitações, gerir convites e gerir estante
    expect(canReviewJoinRequests(member)).toBe(false);
    expect(canReviewJoinRequests(mod)).toBe(true);
    expect(canManageMembers(member)).toBe(false);
    expect(canManageMembers(mod)).toBe(true);
    expect(canManageInvites(member)).toBe(false);
    expect(canManageInvites(mod)).toBe(true);
    expect(canManageShelf(member)).toBe(false);
    expect(canManageShelf(mod)).toBe(true);

    // Apenas ADMIN e OWNER gerenciam cargos e configurações do clube
    expect(canManageRoles(mod)).toBe(false);
    expect(canManageRoles(admin)).toBe(true);
    expect(canManageSettings(mod)).toBe(false);
    expect(canManageSettings(admin)).toBe(true);
    expect(canManageSettings(owner)).toBe(true);

    // Apenas OWNER pode excluir ou transferir o clube
    expect(canDeleteOrTransferClub(admin)).toBe(false);
    expect(canDeleteOrTransferClub(owner)).toBe(true);
    expect(canTransferOwnership(admin, member)).toBe(false);
    expect(canTransferOwnership(owner, pending)).toBe(false);
    expect(canTransferOwnership(owner, owner)).toBe(false);
    expect(canTransferOwnership(owner, admin)).toBe(true);
    expect(canTransferOwnership(owner, member)).toBe(true);
  });

  it("restricts role changes and kicks by hierarchy", () => {
    expect(canChangeRole(admin, member, "MODERATOR")).toBe(true);
    expect(canChangeRole(admin, mod, "MEMBER")).toBe(true);
    expect(canChangeRole(admin, member, "MEMBER")).toBe(false);
    expect(canChangeRole(admin, member, "ADMIN")).toBe(false);
    expect(canChangeRole(admin, owner, "MEMBER")).toBe(false);
    expect(canChangeRole(owner, member, "ADMIN")).toBe(true);
    expect(canChangeRole(owner, admin, "MEMBER")).toBe(true);
    expect(canChangeRole(owner, member, "OWNER")).toBe(false);

    // MODERATOR pode banir MEMBER, mas não MODERATOR/ADMIN/OWNER
    expect(canKickOrBan(mod, member)).toBe(true);
    expect(canKickOrBan(mod, mod)).toBe(false);
    expect(canKickOrBan(mod, admin)).toBe(false);

    // ADMIN pode banir MEMBER e MODERATOR, mas não ADMIN/OWNER
    expect(canKickOrBan(admin, member)).toBe(true);
    expect(canKickOrBan(admin, mod)).toBe(true);
    expect(canKickOrBan(admin, admin)).toBe(false);

    // OWNER pode banir ADMIN/MODERATOR/MEMBER, mas não a si mesmo ou já banido
    expect(canKickOrBan(owner, admin)).toBe(true);
    expect(canKickOrBan(owner, owner)).toBe(false);
    expect(canKickOrBan(owner, banned)).toBe(false);
  });
});
