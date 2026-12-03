"use server";

import { ReadingStatus } from "@prisma/client";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { type ActionResult, fail, ok } from "@/lib/action-result";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/session";
import { ensureBookInCatalog } from "./book.service";
import type { ExternalBookCandidate } from "./book.types";

const ensureBookSchema = z
  .object({
    source: z.enum(["GOOGLE_BOOKS", "OPEN_LIBRARY"]),
    googleBooksId: z.string().trim().max(64).optional(),
    openLibraryKey: z.string().trim().max(64).optional(),
    isbn13: z
      .string()
      .trim()
      .regex(/^\d{13}$/)
      .optional(),
    isbn10: z
      .string()
      .trim()
      .regex(/^[0-9]{9}[0-9X]$/i)
      .optional(),
    title: z.string().trim().min(1).max(300),
    subtitle: z.string().trim().max(300).optional(),
    authors: z.array(z.string().trim().max(120)).max(10),
    synopsis: z.string().max(8000).optional(),
    coverUrl: z.string().url().max(600).optional(),
    pageCount: z.number().int().positive().max(20000).optional(),
    publishedYear: z.number().int().min(1000).max(9999).optional(),
    publisher: z.string().trim().max(150).optional(),
    language: z.string().trim().max(16).optional(),
    categories: z.array(z.string().trim().max(80)).max(10),
  })
  .refine(
    (data) =>
      Boolean(
        data.isbn13 ||
          data.googleBooksId ||
          data.openLibraryKey ||
          data.isbn10,
      ),
    { message: "Identificador externo obrigatório." },
  );

export async function ensureBookInCatalogAction(
  rawCandidate: ExternalBookCandidate,
): Promise<ActionResult<{ id: string; slug: string }>> {
  const reqHeaders = await headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  const limitCheck = checkRateLimit(`books-ensure:${ip}`, 20, 60_000);
  if (!limitCheck.allowed) {
    return fail("Muitas requisições em sequência. Tente novamente em instantes.");
  }

  const parsed = ensureBookSchema.safeParse(rawCandidate);
  if (!parsed.success) {
    return fail("Dados do livro inválidos.");
  }

  try {
    const book = await ensureBookInCatalog(parsed.data);
    updateTag(CACHE_TAGS.book(book.slug));
    updateTag(CACHE_TAGS.exploreBooks);
    return ok({ id: book.id, slug: book.slug });
  } catch {
    return fail("Não foi possível salvar o livro no catálogo.");
  }
}

const upsertUserBookSchema = z.object({
  bookId: z.string().min(1),
  status: z.enum(ReadingStatus),
  currentPage: z.coerce.number().int().min(0).max(50000).default(0),
  currentChapter: z.coerce.number().int().min(0).max(5000).nullable().optional(),
  totalPagesOverride: z.coerce
    .number()
    .int()
    .min(1)
    .max(50000)
    .nullable()
    .optional(),
});

export async function upsertUserBookAction(
  input: z.input<typeof upsertUserBookSchema>,
): Promise<
  ActionResult<{
    id: string;
    status: ReadingStatus;
    currentPage: number;
    currentChapter: number | null;
    totalPagesOverride: number | null;
  }>
> {
  const user = await getCurrentUser();
  if (!user) {
    return fail("Faça login para adicionar livros à sua estante.");
  }

  const limitCheck = checkRateLimit(`userbook:${user.id}`, 40, 60_000);
  if (!limitCheck.allowed) {
    return fail("Muitas atualizações seguidas. Aguarde alguns segundos.");
  }

  const parsed = upsertUserBookSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Dados inválidos para atualizar a estante.");
  }

  const { bookId, status, currentPage, currentChapter, totalPagesOverride } =
    parsed.data;

  const book = await db.book.findUnique({
    where: { id: bookId },
    select: { id: true, slug: true, pageCount: true },
  });

  if (!book) {
    return fail("Livro não encontrado no catálogo.");
  }

  const existing = await db.userBook.findUnique({
    where: { userId_bookId: { userId: user.id, bookId } },
    select: {
      startedAt: true,
      finishedAt: true,
      totalPagesOverride: true,
    },
  });

  const now = new Date();
  const nextOverride =
    totalPagesOverride !== undefined
      ? totalPagesOverride
      : existing?.totalPagesOverride ?? null;
  const effectiveTotal = nextOverride ?? book.pageCount;

  let resolvedPage = currentPage;
  if (effectiveTotal && effectiveTotal > 0) {
    resolvedPage = Math.min(resolvedPage, effectiveTotal);
  }
  if (status === ReadingStatus.COMPLETED && effectiveTotal) {
    resolvedPage = effectiveTotal;
  }

  const startedAt =
    existing?.startedAt ??
    (status === ReadingStatus.READING || status === ReadingStatus.COMPLETED
      ? now
      : null);

  const finishedAt =
    status === ReadingStatus.COMPLETED ? existing?.finishedAt ?? now : null;

  const userBook = await db.userBook.upsert({
    where: { userId_bookId: { userId: user.id, bookId } },
    create: {
      userId: user.id,
      bookId,
      status,
      currentPage: resolvedPage,
      currentChapter: currentChapter ?? null,
      totalPagesOverride: nextOverride,
      startedAt,
      finishedAt,
      progressUpdatedAt: now,
    },
    update: {
      status,
      currentPage: resolvedPage,
      currentChapter: currentChapter ?? null,
      ...(totalPagesOverride !== undefined
        ? { totalPagesOverride: nextOverride }
        : {}),
      startedAt,
      finishedAt,
      progressUpdatedAt: now,
    },
    select: {
      id: true,
      status: true,
      currentPage: true,
      currentChapter: true,
      totalPagesOverride: true,
    },
  });

  updateTag(CACHE_TAGS.book(book.slug));
  revalidatePath(`/livro/${book.slug}`);
  if (user.username) {
    updateTag(CACHE_TAGS.user(user.username));
    revalidatePath(`/u/${user.username}`);
  }

  return ok(userBook);
}

const updateProgressSchema = z.object({
  bookId: z.string().min(1),
  status: z.enum(ReadingStatus).optional(),
  currentPage: z.coerce.number().int().min(0).max(50000),
  currentChapter: z.coerce.number().int().min(0).max(5000).nullable().optional(),
  totalPagesOverride: z.coerce
    .number()
    .int()
    .min(1)
    .max(50000)
    .nullable()
    .optional(),
});

export async function updateReadingProgressAction(
  input: z.input<typeof updateProgressSchema>,
): Promise<
  ActionResult<{
    id: string;
    status: ReadingStatus;
    currentPage: number;
    currentChapter: number | null;
    totalPagesOverride: number | null;
  }>
> {
  const user = await getCurrentUser();
  if (!user) {
    return fail("Faça login para registrar seu progresso.");
  }

  const parsed = updateProgressSchema.safeParse(input);
  if (!parsed.success) {
    return fail("Página ou capítulo inválido.");
  }

  const { bookId, status, currentPage, currentChapter, totalPagesOverride } =
    parsed.data;

  const existing = await db.userBook.findUnique({
    where: { userId_bookId: { userId: user.id, bookId } },
    select: {
      status: true,
      currentChapter: true,
      totalPagesOverride: true,
    },
  });

  const nextStatus = status ?? existing?.status ?? ReadingStatus.READING;

  return upsertUserBookAction({
    bookId,
    status: nextStatus,
    currentPage,
    currentChapter:
      currentChapter !== undefined
        ? currentChapter
        : existing?.currentChapter ?? null,
    totalPagesOverride:
      totalPagesOverride !== undefined
        ? totalPagesOverride
        : existing?.totalPagesOverride ?? null,
  });
}
