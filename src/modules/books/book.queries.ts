import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { db } from "@/lib/db";

export async function getPublicBookBySlug(slug: string) {
  "use cache";
  cacheTag(CACHE_TAGS.book(slug));
  cacheLife("minutes");

  return db.book.findUnique({
    where: { slug },
    include: {
      clubBooks: {
        where: {
          status: "CURRENT",
          club: {
            privacy: { in: ["PUBLIC", "RESTRICTED"] },
            deletedAt: null,
          },
        },
        include: {
          club: {
            select: {
              id: true,
              slug: true,
              name: true,
              description: true,
              avatarUrl: true,
              privacy: true,
              memberCount: true,
            },
          },
        },
        take: 6,
      },
      reviews: {
        where: { isPublic: true, deletedAt: null },
        include: {
          user: {
            select: { name: true, username: true, image: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      },
    },
  });
}
