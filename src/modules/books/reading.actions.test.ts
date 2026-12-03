import { ReadingStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitsForTests } from "@/lib/rate-limit";

const mockGetCurrentUser = vi.fn();
const mockBookFindUnique = vi.fn();
const mockUserBookFindUnique = vi.fn();
const mockUserBookUpsert = vi.fn();
const mockUpdateTag = vi.fn();
const mockRevalidatePath = vi.fn();

vi.mock("@/lib/session", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    book: {
      findUnique: (...args: unknown[]) => mockBookFindUnique(...args),
    },
    userBook: {
      findUnique: (...args: unknown[]) => mockUserBookFindUnique(...args),
      upsert: (...args: unknown[]) => mockUserBookUpsert(...args),
    },
  },
}));

vi.mock("next/cache", () => ({
  updateTag: (...args: unknown[]) => mockUpdateTag(...args),
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
}));

import {
  updateReadingProgressAction,
  upsertUserBookAction,
} from "./reading.actions";

describe("reading.actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimitsForTests();
  });

  it("rejects unauthenticated reading progress updates", async () => {
    mockGetCurrentUser.mockResolvedValueOnce(null);

    const res = await updateReadingProgressAction({
      bookId: "book-1",
      currentPage: 85,
    });

    expect(res).toEqual({
      ok: false,
      error: "Faça login para registrar seu progresso.",
      fieldErrors: undefined,
    });
    expect(mockUserBookUpsert).not.toHaveBeenCalled();
  });

  it("persists READING status at page 85 and invalidates book and user profile caches", async () => {
    mockGetCurrentUser.mockResolvedValue({
      id: "user-1",
      username: "alice",
    });
    mockUserBookFindUnique.mockResolvedValue(null);
    mockBookFindUnique.mockResolvedValueOnce({
      id: "book-1",
      slug: "duna-frank-herbert",
      pageCount: 680,
    });
    mockUserBookUpsert.mockImplementationOnce(async ({ create }) => ({
      id: "ub-1",
      status: create.status,
      currentPage: create.currentPage,
      currentChapter: create.currentChapter,
      totalPagesOverride: create.totalPagesOverride,
    }));

    const res = await updateReadingProgressAction({
      bookId: "book-1",
      status: ReadingStatus.READING,
      currentPage: 85,
      currentChapter: 5,
    });

    expect(res).toEqual({
      ok: true,
      data: {
        id: "ub-1",
        status: ReadingStatus.READING,
        currentPage: 85,
        currentChapter: 5,
        totalPagesOverride: null,
      },
    });
    expect(mockUpdateTag).toHaveBeenCalledWith("book:duna-frank-herbert");
    expect(mockUpdateTag).toHaveBeenCalledWith("user:alice");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/livro/duna-frank-herbert");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/u/alice");
  });

  it("clamps currentPage to totalPagesOverride when marking COMPLETED", async () => {
    mockGetCurrentUser.mockResolvedValueOnce({
      id: "user-1",
      username: "alice",
    });
    mockBookFindUnique.mockResolvedValueOnce({
      id: "book-1",
      slug: "duna-frank-herbert",
      pageCount: 680,
    });
    mockUserBookFindUnique.mockResolvedValueOnce({
      startedAt: new Date("2026-12-01T00:00:00Z"),
      finishedAt: null,
      totalPagesOverride: null,
    });
    mockUserBookUpsert.mockImplementationOnce(async ({ update }) => ({
      id: "ub-1",
      status: update.status,
      currentPage: update.currentPage,
      currentChapter: update.currentChapter,
      totalPagesOverride: update.totalPagesOverride,
    }));

    const res = await upsertUserBookAction({
      bookId: "book-1",
      status: ReadingStatus.COMPLETED,
      currentPage: 100,
      totalPagesOverride: 512,
    });

    expect(res).toEqual({
      ok: true,
      data: {
        id: "ub-1",
        status: ReadingStatus.COMPLETED,
        currentPage: 512,
        currentChapter: null,
        totalPagesOverride: 512,
      },
    });
  });
});
