import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewClub } from "@/modules/clubs/club.policy";

function notFoundResponse(request: NextRequest): NextResponse {
  const res = NextResponse.rewrite(new URL("/__club-not-found__", request.url));
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const match = /^\/c\/([^/]+)(\/.*)?$/.exec(pathname);
  if (!match) {
    return NextResponse.next();
  }

  let slug: string;
  try {
    slug = decodeURIComponent(match[1]);
  } catch {
    return notFoundResponse(request);
  }
  const rest = match[2] ?? "";

  // Rotas de convite (/c/[slug]/convite/[token]) têm validação própria de token,
  // mas nunca podem ser indexadas ou armazenadas em cache compartilhado.
  if (rest.startsWith("/convite/")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  let isRedirect = false;
  let club = await db.club.findFirst({
    where: { slug, deletedAt: null },
    select: { id: true, slug: true, privacy: true, deletedAt: true },
  });

  if (!club) {
    const redirectRecord = await db.clubSlugRedirect.findUnique({
      where: { oldSlug: slug },
      select: {
        club: {
          select: { id: true, slug: true, privacy: true, deletedAt: true },
        },
      },
    });
    if (redirectRecord && redirectRecord.club.deletedAt === null) {
      club = redirectRecord.club;
      isRedirect = true;
    }
  }

  if (!club) {
    return notFoundResponse(request);
  }

  if (club.privacy === "PRIVATE") {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return notFoundResponse(request);
    }

    const membership = await db.clubMember.findUnique({
      where: { clubId_userId: { clubId: club.id, userId } },
      select: { role: true, status: true },
    });

    if (!canViewClub(club, membership)) {
      return notFoundResponse(request);
    }

    if (isRedirect) {
      const redirectRes = NextResponse.redirect(
        new URL(`/c/${club.slug}${rest}${search}`, request.url),
        301,
      );
      redirectRes.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      redirectRes.headers.set("Cache-Control", "private, no-store");
      return redirectRes;
    }

    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  if (isRedirect) {
    return NextResponse.redirect(
      new URL(`/c/${club.slug}${rest}${search}`, request.url),
      301,
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/c/:path*"],
};
