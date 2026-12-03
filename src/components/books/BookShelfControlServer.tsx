import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { BookShelfControl } from "./BookShelfControl";

interface BookShelfControlServerProps {
  bookId: string;
  totalPages: number | null;
}

export async function BookShelfControlServer({
  bookId,
  totalPages,
}: BookShelfControlServerProps) {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <BookShelfControl
        bookId={bookId}
        totalPages={totalPages}
        isAuthenticated={false}
        initialUserBook={null}
      />
    );
  }

  const userBook = await db.userBook.findUnique({
    where: { userId_bookId: { userId: user.id, bookId } },
    select: {
      status: true,
      currentPage: true,
      currentChapter: true,
      totalPagesOverride: true,
    },
  });

  return (
    <BookShelfControl
      bookId={bookId}
      totalPages={totalPages}
      isAuthenticated={true}
      initialUserBook={userBook}
    />
  );
}
