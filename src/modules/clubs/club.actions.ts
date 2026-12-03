"use server";

import crypto from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/action-result";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";
import { slugify } from "@/lib/slug";
import {
  canChangeRole,
  canDeleteOrTransferClub,
  canKickOrBan,
  canManageInvites,
  canManageSettings,
  canManageShelf,
  canReviewJoinRequests,
  canTransferOwnership,
} from "./club.policy";

const RESERVED_CLUB_SLUGS = new Set([
  "admin",
  "api",
  "explorar",
  "novo-clube",
  "meus-clubes",
  "configuracoes",
  "entrar",
  "cadastro",
  "onboarding",
  "convite",
  "estante",
  "membros",
  "eventos",
  "post",
]);

async function getAuthenticatedActor() {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, error: "Faça login para continuar." };
  }
  if (!user.username) {
    return {
      user: null,
      error: "Conclua seu cadastro (@username) antes de participar de clubes.",
    };
  }
  return { user, error: null };
}

class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

const clubAvatarUrlSchema = z
  .string()
  .trim()
  .max(500, "URL de imagem muito longa (máximo 500 caracteres).")
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/uploads/") && !val.includes("..")) return true;
      try {
        return new URL(val).protocol === "https:";
      } catch {
        return false;
      }
    },
    {
      message:
        "URL de imagem inválida. Envie uma imagem ou use um link https:// válido.",
    },
  )
  .nullable()
  .optional();

const createClubSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Nome deve ter pelo menos 3 caracteres.")
    .max(80, "Nome deve ter no máximo 80 caracteres."),
  slug: z
    .string()
    .trim()
    .min(3, "Endereço deve ter pelo menos 3 caracteres.")
    .max(60, "Endereço deve ter no máximo 60 caracteres.")
    .optional(),
  description: z.string().trim().max(1000).optional(),
  rules: z.string().trim().max(2000).optional(),
  avatarUrl: clubAvatarUrlSchema,
  privacy: z.enum(["PUBLIC", "RESTRICTED", "PRIVATE"]).default("PUBLIC"),
});

export async function createClubAction(
  input: z.input<typeof createClubSchema>,
): Promise<ActionResult<{ slug: string }>> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-create:${user.id}`, 5, 60_000);
  if (!limit.allowed) {
    return fail("Muitas criações em sequência. Aguarde alguns segundos.");
  }

  const parsed = createClubSchema.safeParse(input);
  if (!parsed.success) {
    return fail(
      parsed.error.issues[0]?.message ?? "Dados inválidos.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const baseSlug = slugify(parsed.data.slug || parsed.data.name) || "clube";
  if (baseSlug.length < 3 || RESERVED_CLUB_SLUGS.has(baseSlug)) {
    return fail("Escolha outro endereço (slug) para o clube.");
  }

  const [existingClub, existingRedirect] = await Promise.all([
    db.club.findUnique({ where: { slug: baseSlug }, select: { id: true } }),
    db.clubSlugRedirect.findUnique({
      where: { oldSlug: baseSlug },
      select: { id: true },
    }),
  ]);

  const finalSlug =
    existingClub || existingRedirect
      ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`
      : baseSlug;

  const club = await db.$transaction(async (tx) => {
    const created = await tx.club.create({
      data: {
        name: parsed.data.name,
        slug: finalSlug,
        description: parsed.data.description || null,
        rules: parsed.data.rules || null,
        avatarUrl: parsed.data.avatarUrl || null,
        privacy: parsed.data.privacy,
        creatorId: user.id,
        memberCount: 1,
      },
    });

    await tx.clubMember.create({
      data: {
        clubId: created.id,
        userId: user.id,
        role: "OWNER",
        status: "ACTIVE",
      },
    });

    return created;
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  updateTag(CACHE_TAGS.sitemap);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
  }
  revalidatePath("/");
  revalidatePath("/explorar");

  return ok({ slug: club.slug });
}

const updateClubSettingsSchema = z.object({
  clubId: z.string().min(1),
  name: z.string().trim().min(3).max(80),
  slug: z.string().trim().min(3).max(60),
  description: z.string().trim().max(1000).optional(),
  rules: z.string().trim().max(2000).optional(),
  avatarUrl: clubAvatarUrlSchema,
  privacy: z.enum(["PUBLIC", "RESTRICTED", "PRIVATE"]),
});

export async function updateClubSettingsAction(
  input: z.input<typeof updateClubSettingsSchema>,
): Promise<ActionResult<{ slug: string }>> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-settings:${user.id}`, 15, 60_000);
  if (!limit.allowed) {
    return fail("Muitas atualizações seguidas. Aguarde alguns segundos.");
  }

  const parsed = updateClubSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return fail(
      parsed.error.issues[0]?.message ?? "Dados inválidos.",
      parsed.error.flatten().fieldErrors,
    );
  }

  const [club, membership, currentBooks] = await Promise.all([
    db.club.findUnique({ where: { id: parsed.data.clubId } }),
    db.clubMember.findUnique({
      where: {
        clubId_userId: { clubId: parsed.data.clubId, userId: user.id },
      },
    }),
    db.clubBook.findMany({
      where: { clubId: parsed.data.clubId, status: "CURRENT" },
      select: { book: { select: { slug: true } } },
    }),
  ]);

  if (!club || club.deletedAt !== null) {
    return fail("Clube não encontrado.");
  }
  if (!canManageSettings(membership)) {
    return fail("Você não tem permissão para editar este clube.");
  }

  const nextSlug = slugify(parsed.data.slug);
  if (nextSlug.length < 3 || RESERVED_CLUB_SLUGS.has(nextSlug)) {
    return fail("Este endereço (slug) é reservado ou inválido.");
  }

  if (nextSlug !== club.slug) {
    const [clubConflict, redirectConflict] = await Promise.all([
      db.club.findUnique({ where: { slug: nextSlug }, select: { id: true } }),
      db.clubSlugRedirect.findUnique({
        where: { oldSlug: nextSlug },
        select: { clubId: true },
      }),
    ]);

    if (
      clubConflict ||
      (redirectConflict && redirectConflict.clubId !== club.id)
    ) {
      return fail("Este endereço (slug) já está em uso por outro clube.");
    }
  }

  await db.$transaction(async (tx) => {
    if (nextSlug !== club.slug) {
      // Remove eventual redirect reverso para evitar loop (ex.: slug-a -> slug-b -> slug-a)
      await tx.clubSlugRedirect.deleteMany({
        where: { oldSlug: nextSlug, clubId: club.id },
      });

      await tx.clubSlugRedirect.upsert({
        where: { oldSlug: club.slug },
        update: { clubId: club.id },
        create: { oldSlug: club.slug, clubId: club.id },
      });
    }

    await tx.club.update({
      where: { id: club.id },
      data: {
        name: parsed.data.name,
        slug: nextSlug,
        description: parsed.data.description || null,
        rules: parsed.data.rules || null,
        ...(parsed.data.avatarUrl !== undefined
          ? { avatarUrl: parsed.data.avatarUrl || null }
          : {}),
        privacy: parsed.data.privacy,
      },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.club(nextSlug));
  updateTag(CACHE_TAGS.clubShelf(club.id));
  updateTag(CACHE_TAGS.clubPosts(club.id));
  updateTag(CACHE_TAGS.exploreClubs);
  updateTag(CACHE_TAGS.sitemap);

  // PRD §4.2: revalidar livros atuais ao alterar privacidade/nome/slug do clube
  for (const item of currentBooks) {
    updateTag(CACHE_TAGS.book(item.book.slug));
    revalidatePath(`/livro/${item.book.slug}`);
  }

  revalidatePath("/");
  revalidatePath("/explorar");
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${nextSlug}`);

  return ok({ slug: nextSlug });
}

export async function joinClubAction(
  clubId: string,
): Promise<ActionResult<{ status: "ACTIVE" | "PENDING" }>> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-join:${user.id}`, 20, 60_000);
  if (!limit.allowed) {
    return fail("Muitas solicitações seguidas. Aguarde alguns segundos.");
  }

  const [club, existing] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
  ]);

  if (!club || club.deletedAt !== null) {
    return fail("Clube não encontrado.");
  }
  if (club.privacy === "PRIVATE") {
    return fail("Este clube é privado e requer um link de convite.");
  }
  if (existing?.status === "BANNED") {
    return fail("Você não pode entrar neste clube.");
  }
  if (existing?.status === "ACTIVE") {
    return ok({ status: "ACTIVE" });
  }
  if (existing?.status === "PENDING") {
    return ok({ status: "PENDING" });
  }

  const nextStatus = club.privacy === "PUBLIC" ? "ACTIVE" : "PENDING";

  await db.$transaction(async (tx) => {
    await tx.clubMember.upsert({
      where: { clubId_userId: { clubId: club.id, userId: user.id } },
      update: {},
      create: {
        clubId: club.id,
        userId: user.id,
        role: "MEMBER",
        status: nextStatus,
      },
    });

    const activeCount = await tx.clubMember.count({
      where: { clubId: club.id, status: "ACTIVE" },
    });
    await tx.club.update({
      where: { id: club.id },
      data: { memberCount: activeCount },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
  }
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/membros`);
  return ok({ status: nextStatus });
}

export async function leaveClubAction(clubId: string): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, membership] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !membership) {
    return fail("Associação não encontrada.");
  }
  if (membership.role === "OWNER") {
    return fail("O fundador não pode sair sem transferir ou excluir o clube.");
  }

  await db.$transaction(async (tx) => {
    await tx.clubMember.deleteMany({
      where: { id: membership.id, clubId: club.id },
    });
    const activeCount = await tx.clubMember.count({
      where: { clubId: club.id, status: "ACTIVE" },
    });
    await tx.club.update({
      where: { id: club.id },
      data: { memberCount: activeCount },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
  }
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function approveMemberAction(
  clubId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, actor, target] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !canReviewJoinRequests(actor) || !target) {
    return fail("Ação não permitida.");
  }
  if (target.status !== "PENDING") {
    return fail("Este usuário não está pendente de aprovação.");
  }

  await db.$transaction(async (tx) => {
    await tx.clubMember.updateMany({
      where: { id: target.id, status: "PENDING" },
      data: { status: "ACTIVE", joinedAt: new Date() },
    });

    const activeCount = await tx.clubMember.count({
      where: { clubId: club.id, status: "ACTIVE" },
    });
    await tx.club.update({
      where: { id: club.id },
      data: { memberCount: activeCount },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function rejectMemberAction(
  clubId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, actor, target] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !canReviewJoinRequests(actor) || !target) {
    return fail("Ação não permitida.");
  }
  if (target.status !== "PENDING") {
    return fail("Apenas solicitações pendentes podem ser rejeitadas.");
  }

  await db.clubMember.deleteMany({
    where: { id: target.id, status: "PENDING" },
  });
  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function banMemberAction(
  clubId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, actor, target] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !target || !canKickOrBan(actor, target)) {
    return fail("Você não tem permissão para banir este membro.");
  }

  await db.$transaction(async (tx) => {
    await tx.clubMember.update({
      where: { id: target.id },
      data: { status: "BANNED", role: "MEMBER" },
    });

    const activeCount = await tx.clubMember.count({
      where: { clubId: club.id, status: "ACTIVE" },
    });
    await tx.club.update({
      where: { id: club.id },
      data: { memberCount: activeCount },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function changeMemberRoleAction(
  clubId: string,
  targetUserId: string,
  newRole: "ADMIN" | "MODERATOR" | "MEMBER",
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, actor, target] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !target || !canChangeRole(actor, target, newRole)) {
    return fail("Você não tem permissão para alterar este cargo.");
  }

  await db.clubMember.update({
    where: { id: target.id },
    data: { role: newRole },
  });

  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function transferClubOwnershipAction(
  clubId: string,
  targetUserId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  if (targetUserId === user.id) {
    return fail("Você já é o fundador deste clube.");
  }

  const [club, actor, target] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: targetUserId } },
    }),
  ]);

  if (!club || club.deletedAt !== null) {
    return fail("Clube não encontrado.");
  }
  if (!canTransferOwnership(actor, target) || !actor || !target) {
    return fail("Apenas o fundador pode transferir a posse para um membro ativo.");
  }

  await db.$transaction([
    db.clubMember.update({
      where: { id: actor.id },
      data: { role: "ADMIN" },
    }),
    db.clubMember.update({
      where: { id: target.id },
      data: { role: "OWNER" },
    }),
    db.club.update({
      where: { id: club.id },
      data: { creatorId: target.userId },
    }),
  ]);

  updateTag(CACHE_TAGS.club(club.slug));
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/membros`);
  revalidatePath(`/c/${club.slug}/configuracoes`);
  return ok(undefined);
}

const createInviteOptionsSchema = z
  .object({
    maxUses: z.number().int().min(1).max(10_000).nullable().optional(),
    expiresInDays: z.number().int().min(1).max(365).nullable().optional(),
  })
  .optional();

export async function createInviteLinkAction(
  clubId: string,
  options?: z.input<typeof createInviteOptionsSchema>,
): Promise<ActionResult<{ token: string }>> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-invite:${user.id}`, 15, 60_000);
  if (!limit.allowed) {
    return fail("Muitos convites gerados em sequência. Aguarde alguns segundos.");
  }

  const parsedOptions = createInviteOptionsSchema.safeParse(options);
  if (!parsedOptions.success) {
    return fail("Opções de convite inválidas.");
  }

  const [club, membership] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !canManageInvites(membership)) {
    return fail("Você não tem permissão para criar convites.");
  }

  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt =
    parsedOptions.data?.expiresInDays && parsedOptions.data.expiresInDays > 0
      ? new Date(Date.now() + parsedOptions.data.expiresInDays * 86_400_000)
      : null;

  await db.clubInvite.create({
    data: {
      clubId: club.id,
      token,
      createdById: user.id,
      maxUses: parsedOptions.data?.maxUses ?? null,
      expiresAt,
    },
  });

  revalidatePath(`/c/${club.slug}/membros`);
  return ok({ token });
}

export async function revokeInviteAction(
  clubId: string,
  inviteId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, membership] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
  ]);

  if (!club || club.deletedAt !== null || !canManageInvites(membership)) {
    return fail("Você não tem permissão para revogar convites.");
  }

  await db.clubInvite.updateMany({
    where: { id: inviteId, clubId: club.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  revalidatePath(`/c/${club.slug}/membros`);
  return ok(undefined);
}

export async function acceptInviteAction(
  token: string,
): Promise<ActionResult<{ clubSlug: string }>> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-accept-invite:${user.id}`, 15, 60_000);
  if (!limit.allowed) {
    return fail("Muitas tentativas seguidas. Aguarde alguns segundos.");
  }

  const invite = await db.clubInvite.findUnique({
    where: { token },
    include: { club: true },
  });

  if (!invite || invite.club.deletedAt !== null) {
    return fail("Convite inválido ou clube inexistente.");
  }
  if (invite.revokedAt !== null) {
    return fail("Este convite foi revogado.");
  }
  const now = new Date();
  if (invite.expiresAt && invite.expiresAt < now) {
    return fail("Este convite expirou.");
  }
  if (invite.maxUses !== null && invite.usesCount >= invite.maxUses) {
    return fail("Este convite atingiu o limite de usos.");
  }

  const existing = await db.clubMember.findUnique({
    where: {
      clubId_userId: { clubId: invite.clubId, userId: user.id },
    },
  });

  if (existing?.status === "BANNED") {
    return fail("Você não pode entrar neste clube.");
  }
  if (existing?.status === "ACTIVE") {
    return ok({ clubSlug: invite.club.slug });
  }

  try {
    await db.$transaction(async (tx) => {
      // Incremento atômico condicional para evitar race condition em maxUses
      const consumed = await tx.clubInvite.updateMany({
        where: {
          id: invite.id,
          revokedAt: null,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          ...(invite.maxUses !== null
            ? { usesCount: { lt: invite.maxUses } }
            : {}),
        },
        data: { usesCount: { increment: 1 } },
      });

      if (consumed.count === 0) {
        throw new DomainError(
          "Este convite não está mais disponível (expirado, revogado ou esgotado).",
        );
      }

      if (existing) {
        await tx.clubMember.update({
          where: { id: existing.id },
          data: { status: "ACTIVE", joinedAt: now },
        });
      } else {
        await tx.clubMember.create({
          data: {
            clubId: invite.clubId,
            userId: user.id,
            role: "MEMBER",
            status: "ACTIVE",
          },
        });
      }

      const activeCount = await tx.clubMember.count({
        where: { clubId: invite.clubId, status: "ACTIVE" },
      });
      await tx.club.update({
        where: { id: invite.clubId },
        data: { memberCount: activeCount },
      });
    });
  } catch (err) {
    if (err instanceof DomainError) {
      return fail(err.message);
    }
    return fail("Não foi possível aceitar o convite no momento.");
  }

  updateTag(CACHE_TAGS.club(invite.club.slug));
  updateTag(CACHE_TAGS.exploreClubs);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
  }
  revalidatePath(`/c/${invite.club.slug}`);
  revalidatePath(`/c/${invite.club.slug}/membros`);
  return ok({ clubSlug: invite.club.slug });
}

const setClubBookSchema = z.object({
  clubId: z.string().min(1),
  bookId: z.string().min(1),
  status: z.enum(["CURRENT", "WISHLIST", "COMPLETED"]),
});

export async function setClubBookAction(
  input: z.input<typeof setClubBookSchema>,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const limit = checkRateLimit(`club-shelf:${user.id}`, 30, 60_000);
  if (!limit.allowed) {
    return fail("Muitas alterações na estante em sequência. Aguarde.");
  }

  const parsed = setClubBookSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Dados inválidos para a estante do clube.");
  }

  const [club, membership, book, previousCurrentBooks] = await Promise.all([
    db.club.findUnique({ where: { id: parsed.data.clubId } }),
    db.clubMember.findUnique({
      where: {
        clubId_userId: { clubId: parsed.data.clubId, userId: user.id },
      },
    }),
    db.book.findUnique({
      where: { id: parsed.data.bookId },
      select: { id: true, slug: true },
    }),
    parsed.data.status === "CURRENT"
      ? db.clubBook.findMany({
          where: {
            clubId: parsed.data.clubId,
            status: "CURRENT",
            bookId: { not: parsed.data.bookId },
          },
          select: { book: { select: { slug: true } } },
        })
      : Promise.resolve([]),
  ]);

  if (!club || club.deletedAt !== null || !book) {
    return fail("Clube ou livro não encontrado.");
  }
  if (!canManageShelf(membership)) {
    return fail("Você não tem permissão para gerenciar a estante do clube.");
  }

  const now = new Date();

  await db.$transaction(async (tx) => {
    if (parsed.data.status === "CURRENT") {
      await tx.clubBook.updateMany({
        where: { clubId: club.id, status: "CURRENT", bookId: { not: book.id } },
        data: { status: "COMPLETED", finishedAt: now },
      });
    }

    await tx.clubBook.upsert({
      where: {
        clubId_bookId: { clubId: club.id, bookId: book.id },
      },
      update: {
        status: parsed.data.status,
        startedAt: parsed.data.status === "CURRENT" ? now : undefined,
        finishedAt: parsed.data.status === "COMPLETED" ? now : null,
      },
      create: {
        clubId: club.id,
        bookId: book.id,
        status: parsed.data.status,
        startedAt: parsed.data.status === "CURRENT" ? now : null,
        finishedAt: parsed.data.status === "COMPLETED" ? now : null,
      },
    });
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.clubShelf(club.id));
  updateTag(CACHE_TAGS.book(book.slug));
  updateTag(CACHE_TAGS.exploreBooks);
  updateTag(CACHE_TAGS.exploreClubs);

  for (const prev of previousCurrentBooks) {
    updateTag(CACHE_TAGS.book(prev.book.slug));
    revalidatePath(`/livro/${prev.book.slug}`);
  }

  revalidatePath(`/c/${club.slug}/estante`);
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/livro/${book.slug}`);
  revalidatePath("/");
  return ok(undefined);
}

export async function removeClubBookAction(
  clubId: string,
  bookId: string,
): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, membership, book] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.book.findUnique({
      where: { id: bookId },
      select: { slug: true },
    }),
  ]);

  if (!club || club.deletedAt !== null || !canManageShelf(membership)) {
    return fail("Ação não permitida.");
  }

  await db.clubBook.deleteMany({
    where: { clubId: club.id, bookId },
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.clubShelf(club.id));
  if (book) {
    updateTag(CACHE_TAGS.book(book.slug));
    revalidatePath(`/livro/${book.slug}`);
  }
  revalidatePath(`/c/${club.slug}`);
  revalidatePath(`/c/${club.slug}/estante`);
  return ok(undefined);
}

export async function deleteClubAction(clubId: string): Promise<ActionResult> {
  const { user, error } = await getAuthenticatedActor();
  if (!user) return fail(error);

  const [club, membership, currentBooks] = await Promise.all([
    db.club.findUnique({ where: { id: clubId } }),
    db.clubMember.findUnique({
      where: { clubId_userId: { clubId, userId: user.id } },
    }),
    db.clubBook.findMany({
      where: { clubId, status: "CURRENT" },
      select: { book: { select: { slug: true } } },
    }),
  ]);

  if (!club || club.deletedAt !== null) {
    return fail("Clube não encontrado.");
  }
  if (!canDeleteOrTransferClub(membership)) {
    return fail("Apenas o fundador pode excluir o clube.");
  }

  await db.club.update({
    where: { id: club.id },
    data: { deletedAt: new Date() },
  });

  updateTag(CACHE_TAGS.club(club.slug));
  updateTag(CACHE_TAGS.clubShelf(club.id));
  updateTag(CACHE_TAGS.exploreClubs);
  updateTag(CACHE_TAGS.sitemap);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
  }

  for (const item of currentBooks) {
    updateTag(CACHE_TAGS.book(item.book.slug));
    revalidatePath(`/livro/${item.book.slug}`);
  }

  revalidatePath("/");
  revalidatePath("/explorar");
  return ok(undefined);
}
