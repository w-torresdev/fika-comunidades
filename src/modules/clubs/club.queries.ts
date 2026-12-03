import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";

const CURRENT_BOOK_SELECT = {
  id: true,
  slug: true,
  title: true,
  authors: true,
  coverUrl: true,
  pageCount: true,
} as const;

export async function getPublicClubMetadata(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.club(slug));
  cacheLife("minutes");

  const club = await db.club.findFirst({
    where: { slug, deletedAt: null },
    select: {
      slug: true,
      name: true,
      description: true,
      privacy: true,
      coverUrl: true,
    },
  });

  if (!club || club.privacy === "PRIVATE") {
    return { kind: "PRIVATE_OR_MISSING" as const };
  }

  return {
    kind: "PUBLIC" as const,
    club: {
      slug: club.slug,
      name: club.name,
      description: club.description,
      privacy: club.privacy,
      coverUrl: club.coverUrl,
    },
  };
}

async function getCachedPublicClubContext(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.club(slug));
  cacheLife("minutes");

  const club = await db.club.findFirst({
    where: { slug, deletedAt: null },
  });

  if (!club) {
    const redirectRecord = await db.clubSlugRedirect.findUnique({
      where: { oldSlug: slug },
      include: {
        club: {
          select: { id: true, slug: true, privacy: true, deletedAt: true },
        },
      },
    });

    if (!redirectRecord || redirectRecord.club.deletedAt !== null) {
      return { kind: "MISSING" as const };
    }

    if (redirectRecord.club.privacy === "PRIVATE") {
      return {
        kind: "PRIVATE_REDIRECT" as const,
        clubId: redirectRecord.club.id,
        redirectToSlug: redirectRecord.club.slug,
      };
    }

    return {
      kind: "REDIRECT" as const,
      redirectToSlug: redirectRecord.club.slug,
    };
  }

  if (club.privacy === "PRIVATE") {
    return { kind: "PRIVATE" as const, clubId: club.id };
  }

  cacheTag(CACHE_TAGS.clubShelf(club.id));

  const currentBook = await db.clubBook.findFirst({
    where: { clubId: club.id, status: "CURRENT" },
    include: { book: { select: CURRENT_BOOK_SELECT } },
    orderBy: { updatedAt: "desc" },
  });

  return { kind: "PUBLIC" as const, club, currentBook };
}

export async function getClubContext(slug: string, viewerId?: string) {
  const cached = await getCachedPublicClubContext(slug);

  if (cached.kind === "MISSING") {
    return {
      club: null,
      membership: null,
      currentBook: null,
      redirectToSlug: null as string | null,
    };
  }

  if (cached.kind === "REDIRECT") {
    return {
      club: null,
      membership: null,
      currentBook: null,
      redirectToSlug: cached.redirectToSlug,
    };
  }

  if (cached.kind === "PRIVATE_REDIRECT") {
    if (!viewerId) {
      return {
        club: null,
        membership: null,
        currentBook: null,
        redirectToSlug: null as string | null,
      };
    }
    const membership = await db.clubMember.findUnique({
      where: {
        clubId_userId: { clubId: cached.clubId, userId: viewerId },
      },
      select: { status: true },
    });
    return {
      club: null,
      membership: null,
      currentBook: null,
      redirectToSlug:
        membership?.status === "ACTIVE" ? cached.redirectToSlug : null,
    };
  }

  if (cached.kind === "PRIVATE") {
    if (!viewerId) {
      return {
        club: null,
        membership: null,
        currentBook: null,
        redirectToSlug: null as string | null,
      };
    }

    const [club, membership, currentBook] = await Promise.all([
      db.club.findFirst({
        where: { id: cached.clubId, deletedAt: null },
      }),
      db.clubMember.findUnique({
        where: {
          clubId_userId: { clubId: cached.clubId, userId: viewerId },
        },
      }),
      db.clubBook.findFirst({
        where: { clubId: cached.clubId, status: "CURRENT" },
        include: { book: { select: CURRENT_BOOK_SELECT } },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    return {
      club,
      membership,
      currentBook,
      redirectToSlug: null as string | null,
    };
  }

  const membership = viewerId
    ? await db.clubMember.findUnique({
        where: {
          clubId_userId: { clubId: cached.club.id, userId: viewerId },
        },
      })
    : null;

  return {
    club: cached.club,
    membership,
    currentBook: cached.currentBook,
    redirectToSlug: null as string | null,
  };
}

async function queryShelfItems(clubId: string) {
  const items = await db.clubBook.findMany({
    where: { clubId },
    include: {
      book: { select: CURRENT_BOOK_SELECT },
    },
    orderBy: [{ orderIndex: "asc" }, { updatedAt: "desc" }],
  });

  return {
    current: items.filter((item) => item.status === "CURRENT"),
    wishlist: items.filter((item) => item.status === "WISHLIST"),
    completed: items.filter((item) => item.status === "COMPLETED"),
  };
}

async function getCachedClubShelf(clubId: string) {
  "use cache";
  cacheTag(CACHE_TAGS.clubShelf(clubId));
  cacheLife("minutes");

  return queryShelfItems(clubId);
}

export async function getClubShelf(clubId: string, isPrivate = false) {
  if (isPrivate) {
    return queryShelfItems(clubId);
  }
  return getCachedClubShelf(clubId);
}

export async function getClubMembers(clubId: string) {
  return db.clubMember.findMany({
    where: { clubId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
        },
      },
    },
    orderBy: [{ status: "asc" }, { joinedAt: "asc" }],
  });
}

export async function getClubInvites(clubId: string) {
  return db.clubInvite.findMany({
    where: { clubId },
    include: {
      createdBy: {
        select: { name: true, username: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}

export async function getInviteByToken(token: string) {
  return db.clubInvite.findUnique({
    where: { token },
    include: {
      club: {
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          privacy: true,
          memberCount: true,
          deletedAt: true,
        },
      },
    },
  });
}
