import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitsForTests } from "@/lib/rate-limit";

const mockGetCurrentUser = vi.fn();
const mockUpdateTag = vi.fn();
const mockRevalidatePath = vi.fn();

const mockClubFindUnique = vi.fn();
const mockClubCreate = vi.fn();
const mockClubUpdate = vi.fn();
const mockSlugRedirectFindUnique = vi.fn();
const mockSlugRedirectDeleteMany = vi.fn();
const mockSlugRedirectUpsert = vi.fn();
const mockClubMemberFindUnique = vi.fn();
const mockClubMemberCreate = vi.fn();
const mockClubMemberUpsert = vi.fn();
const mockClubMemberUpdate = vi.fn();
const mockClubMemberUpdateMany = vi.fn();
const mockClubMemberDeleteMany = vi.fn();
const mockClubMemberCount = vi.fn();
const mockClubInviteFindUnique = vi.fn();
const mockClubInviteCreate = vi.fn();
const mockClubInviteUpdateMany = vi.fn();
const mockClubBookFindMany = vi.fn();
const mockClubBookUpdateMany = vi.fn();
const mockClubBookUpsert = vi.fn();
const mockBookFindUnique = vi.fn();

const txMock = {
  club: {
    create: (...args: unknown[]) => mockClubCreate(...args),
    update: (...args: unknown[]) => mockClubUpdate(...args),
  },
  clubSlugRedirect: {
    deleteMany: (...args: unknown[]) => mockSlugRedirectDeleteMany(...args),
    upsert: (...args: unknown[]) => mockSlugRedirectUpsert(...args),
  },
  clubMember: {
    create: (...args: unknown[]) => mockClubMemberCreate(...args),
    upsert: (...args: unknown[]) => mockClubMemberUpsert(...args),
    update: (...args: unknown[]) => mockClubMemberUpdate(...args),
    updateMany: (...args: unknown[]) => mockClubMemberUpdateMany(...args),
    deleteMany: (...args: unknown[]) => mockClubMemberDeleteMany(...args),
    count: (...args: unknown[]) => mockClubMemberCount(...args),
  },
  clubInvite: {
    updateMany: (...args: unknown[]) => mockClubInviteUpdateMany(...args),
  },
  clubBook: {
    updateMany: (...args: unknown[]) => mockClubBookUpdateMany(...args),
    upsert: (...args: unknown[]) => mockClubBookUpsert(...args),
  },
};

vi.mock("@/lib/session", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("next/cache", () => ({
  updateTag: (...args: unknown[]) => mockUpdateTag(...args),
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

vi.mock("@/lib/db", () => ({
  db: {
    club: {
      findUnique: (...args: unknown[]) => mockClubFindUnique(...args),
      update: (...args: unknown[]) => mockClubUpdate(...args),
    },
    clubSlugRedirect: {
      findUnique: (...args: unknown[]) => mockSlugRedirectFindUnique(...args),
    },
    clubMember: {
      findUnique: (...args: unknown[]) => mockClubMemberFindUnique(...args),
      update: (...args: unknown[]) => mockClubMemberUpdate(...args),
      deleteMany: (...args: unknown[]) => mockClubMemberDeleteMany(...args),
    },
    clubInvite: {
      findUnique: (...args: unknown[]) => mockClubInviteFindUnique(...args),
      create: (...args: unknown[]) => mockClubInviteCreate(...args),
      updateMany: (...args: unknown[]) => mockClubInviteUpdateMany(...args),
    },
    clubBook: {
      findMany: (...args: unknown[]) => mockClubBookFindMany(...args),
      deleteMany: vi.fn(),
    },
    book: {
      findUnique: (...args: unknown[]) => mockBookFindUnique(...args),
    },
    $transaction: async (arg: unknown) => {
      if (typeof arg === "function") {
        return arg(txMock);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return undefined;
    },
  },
}));

import {
  acceptInviteAction,
  approveMemberAction,
  createClubAction,
  deleteClubAction,
  joinClubAction,
  setClubBookAction,
  transferClubOwnershipAction,
  updateClubSettingsAction,
} from "./club.actions";

describe("club.actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitsForTests();
    mockGetCurrentUser.mockResolvedValue({
      id: "user-1",
      username: "alice",
    });
  });

  it("blocks reserved slugs when creating a club", async () => {
    const res = await createClubAction({
      name: "Explorar",
      slug: "explorar",
      privacy: "PUBLIC",
    });

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain("endereço");
    }
    expect(mockClubCreate).not.toHaveBeenCalled();
  });

  it("validates club avatarUrl (allows /uploads/* and https://*, blocks unsafe URLs)", async () => {
    const badRes = await createClubAction({
      name: "Clube com Avatar Ruim",
      avatarUrl: "javascript:alert(1)",
      privacy: "PUBLIC",
    });
    expect(badRes.ok).toBe(false);

    mockClubFindUnique.mockResolvedValueOnce(null);
    mockSlugRedirectFindUnique.mockResolvedValueOnce(null);
    mockClubCreate.mockResolvedValueOnce({
      id: "club-av",
      slug: "clube-com-avatar",
    });

    const okRes = await createClubAction({
      name: "Clube com Avatar",
      avatarUrl: "/uploads/avatar-clube.png",
      privacy: "PUBLIC",
    });
    expect(okRes).toEqual({ ok: true, data: { slug: "clube-com-avatar" } });
    expect(mockClubCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          avatarUrl: "/uploads/avatar-clube.png",
        }),
      }),
    );
  });

  it("records ClubSlugRedirect and invalidates current book tags when updating slug and privacy to PRIVATE", async () => {
    mockClubFindUnique
      .mockResolvedValueOnce({
        id: "club-1",
        slug: "clube-antigo",
        name: "Clube Antigo",
        privacy: "PUBLIC",
        deletedAt: null,
      })
      .mockResolvedValueOnce(null);
    mockSlugRedirectFindUnique.mockResolvedValueOnce(null);
    mockClubMemberFindUnique.mockResolvedValueOnce({
      id: "mem-1",
      role: "ADMIN",
      status: "ACTIVE",
    });
    mockClubBookFindMany.mockResolvedValueOnce([
      { book: { slug: "duna-frank-herbert" } },
    ]);

    const res = await updateClubSettingsAction({
      clubId: "club-1",
      name: "Clube Secreto",
      slug: "clube-novo",
      privacy: "PRIVATE",
    });

    expect(res).toEqual({ ok: true, data: { slug: "clube-novo" } });
    expect(mockSlugRedirectDeleteMany).toHaveBeenCalledWith({
      where: { oldSlug: "clube-novo", clubId: "club-1" },
    });
    expect(mockSlugRedirectUpsert).toHaveBeenCalledWith({
      where: { oldSlug: "clube-antigo" },
      update: { clubId: "club-1" },
      create: { oldSlug: "clube-antigo", clubId: "club-1" },
    });
    expect(mockUpdateTag).toHaveBeenCalledWith("book:duna-frank-herbert");
    expect(mockUpdateTag).toHaveBeenCalledWith("club:clube-antigo");
    expect(mockUpdateTag).toHaveBeenCalledWith("club:clube-novo");
  });

  it("enforces privacy rules on joinClubAction (PUBLIC=ACTIVE, RESTRICTED=PENDING, PRIVATE=fail)", async () => {
    mockClubMemberFindUnique.mockResolvedValue(null);
    mockClubMemberCount.mockResolvedValue(2);

    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-priv",
      slug: "secreto",
      privacy: "PRIVATE",
      deletedAt: null,
    });
    const privRes = await joinClubAction("club-priv");
    expect(privRes.ok).toBe(false);

    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-rest",
      slug: "restrito",
      privacy: "RESTRICTED",
      deletedAt: null,
    });
    const restRes = await joinClubAction("club-rest");
    expect(restRes).toEqual({ ok: true, data: { status: "PENDING" } });

    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-pub",
      slug: "publico",
      privacy: "PUBLIC",
      deletedAt: null,
    });
    const pubRes = await joinClubAction("club-pub");
    expect(pubRes).toEqual({ ok: true, data: { status: "ACTIVE" } });
  });

  it("allows MODERATOR to approve pending requests per PRD §4.1", async () => {
    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-1",
      slug: "clube-1",
      privacy: "RESTRICTED",
      deletedAt: null,
    });
    mockClubMemberFindUnique
      .mockResolvedValueOnce({
        id: "mem-mod",
        role: "MODERATOR",
        status: "ACTIVE",
      })
      .mockResolvedValueOnce({
        id: "mem-pending",
        role: "MEMBER",
        status: "PENDING",
      });
    mockClubMemberCount.mockResolvedValueOnce(5);

    const res = await approveMemberAction("club-1", "user-2");
    expect(res).toEqual({ ok: true, data: undefined });
    expect(mockClubMemberUpdateMany).toHaveBeenCalled();
  });

  it("rejects revoked, expired, and concurrently exhausted invites, and accepts valid invites", async () => {
    // Revogado
    mockClubInviteFindUnique.mockResolvedValueOnce({
      id: "inv-1",
      clubId: "club-1",
      revokedAt: new Date(),
      expiresAt: null,
      maxUses: null,
      usesCount: 0,
      club: { id: "club-1", slug: "privado", deletedAt: null },
    });
    const revokedRes = await acceptInviteAction("tok-revoked");
    expect(revokedRes.ok).toBe(false);

    // Expirado
    mockClubInviteFindUnique.mockResolvedValueOnce({
      id: "inv-2",
      clubId: "club-1",
      revokedAt: null,
      expiresAt: new Date(Date.now() - 60_000),
      maxUses: null,
      usesCount: 0,
      club: { id: "club-1", slug: "privado", deletedAt: null },
    });
    const expiredRes = await acceptInviteAction("tok-expired");
    expect(expiredRes.ok).toBe(false);

    // Concorrência (esgotou entre leitura e update atômico)
    mockClubInviteFindUnique.mockResolvedValueOnce({
      id: "inv-3",
      clubId: "club-1",
      revokedAt: null,
      expiresAt: null,
      maxUses: 1,
      usesCount: 0,
      club: { id: "club-1", slug: "privado", deletedAt: null },
    });
    mockClubMemberFindUnique.mockResolvedValueOnce(null);
    mockClubInviteUpdateMany.mockResolvedValueOnce({ count: 0 });
    const raceRes = await acceptInviteAction("tok-race");
    expect(raceRes.ok).toBe(false);
    expect(mockClubMemberCreate).not.toHaveBeenCalled();

    // Válido
    mockClubInviteFindUnique.mockResolvedValueOnce({
      id: "inv-4",
      clubId: "club-1",
      revokedAt: null,
      expiresAt: null,
      maxUses: 5,
      usesCount: 1,
      club: { id: "club-1", slug: "privado", deletedAt: null },
    });
    mockClubMemberFindUnique.mockResolvedValueOnce(null);
    mockClubInviteUpdateMany.mockResolvedValueOnce({ count: 1 });
    mockClubMemberCount.mockResolvedValueOnce(3);

    const validRes = await acceptInviteAction("tok-valid");
    expect(validRes).toEqual({ ok: true, data: { clubSlug: "privado" } });
    expect(mockClubMemberCreate).toHaveBeenCalled();
  });

  it("restricts deleteClubAction and transferClubOwnershipAction strictly to OWNER", async () => {
    // ADMIN tentando excluir -> negado
    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-1",
      slug: "clube-1",
      deletedAt: null,
    });
    mockClubMemberFindUnique.mockResolvedValueOnce({
      id: "mem-admin",
      role: "ADMIN",
      status: "ACTIVE",
    });
    mockClubBookFindMany.mockResolvedValueOnce([]);

    const delDenied = await deleteClubAction("club-1");
    expect(delDenied.ok).toBe(false);

    // OWNER transferindo posse -> permitido
    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-1",
      slug: "clube-1",
      deletedAt: null,
    });
    mockClubMemberFindUnique
      .mockResolvedValueOnce({
        id: "mem-owner",
        userId: "user-1",
        role: "OWNER",
        status: "ACTIVE",
      })
      .mockResolvedValueOnce({
        id: "mem-target",
        userId: "user-2",
        role: "ADMIN",
        status: "ACTIVE",
      });

    const transferOk = await transferClubOwnershipAction("club-1", "user-2");
    expect(transferOk).toEqual({ ok: true, data: undefined });
  });

  it("invalidates both previous CURRENT book and new CURRENT book caches on setClubBookAction", async () => {
    mockClubFindUnique.mockResolvedValueOnce({
      id: "club-1",
      slug: "clube-duna",
      deletedAt: null,
    });
    mockClubMemberFindUnique.mockResolvedValueOnce({
      id: "mem-mod",
      role: "MODERATOR",
      status: "ACTIVE",
    });
    mockBookFindUnique.mockResolvedValueOnce({
      id: "book-new",
      slug: "messias-de-duna",
    });
    mockClubBookFindMany.mockResolvedValueOnce([
      { book: { slug: "duna-frank-herbert" } },
    ]);

    const res = await setClubBookAction({
      clubId: "club-1",
      bookId: "book-new",
      status: "CURRENT",
    });

    expect(res).toEqual({ ok: true, data: undefined });
    expect(mockUpdateTag).toHaveBeenCalledWith("book:duna-frank-herbert");
    expect(mockUpdateTag).toHaveBeenCalledWith("book:messias-de-duna");
    expect(mockUpdateTag).toHaveBeenCalledWith("club-shelf:club-1");
  });
});
