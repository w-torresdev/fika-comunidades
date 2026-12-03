export const CACHE_TAGS = {
  exploreClubs: "explore:clubs",
  exploreBooks: "explore:books",
  sitemap: "sitemap",
  club: (slug: string) => `club:${slug}`,
  clubShelf: (clubId: string) => `club-shelf:${clubId}`,
  clubPosts: (clubId: string) => `club-posts:${clubId}`,
  clubEvents: (clubId: string) => `club-events:${clubId}`,
  post: (postId: string) => `post:${postId}`,
  book: (bookSlug: string) => `book:${bookSlug}`,
  user: (username: string) => `user:${username}`,
} as const;
