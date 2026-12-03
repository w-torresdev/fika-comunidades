import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/rate-limit";
import { searchBooksHybrid } from "@/modules/books/book.service";

const searchQuerySchema = z.object({
  q: z.string().trim().min(2, "Digite pelo menos 2 caracteres").max(100),
  limit: z.coerce.number().int().min(1).max(20).default(8),
});

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

  const limitCheck = checkRateLimit(`books-search:${ip}`, 30, 60_000);
  if (!limitCheck.allowed) {
    return NextResponse.json(
      { error: "Muitas buscas em sequência. Aguarde alguns segundos." },
      {
        status: 429,
        headers: { "Retry-After": String(limitCheck.retryAfterSeconds) },
      },
    );
  }

  const parsed = searchQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
    limit: request.nextUrl.searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Parâmetros inválidos." },
      { status: 400 },
    );
  }

  try {
    const items = await searchBooksHybrid(parsed.data.q, parsed.data.limit);
    return NextResponse.json(
      { items },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=60, s-maxage=120",
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Não foi possível buscar livros no momento." },
      { status: 500 },
    );
  }
}
