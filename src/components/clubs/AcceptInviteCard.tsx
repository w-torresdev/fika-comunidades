"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { Footnote } from "@/components/ui/Footnote";
import { FormError } from "@/components/ui/FormError";
import { PageCard } from "@/components/ui/PageCard";
import { acceptInviteAction } from "@/modules/clubs/club.actions";

interface AcceptInviteCardProps {
  token: string;
  clubSlug: string;
  clubName: string | null;
  clubDescription: string | null;
  memberCount: number | null;
  isLoggedIn: boolean;
  invalidReason: string | null;
}

export function AcceptInviteCard({
  token,
  clubSlug,
  clubName,
  clubDescription,
  memberCount,
  isLoggedIn,
  invalidReason,
}: AcceptInviteCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (invalidReason) {
    return (
      <PageCard padding="lg" stack>
        <ChapterLabel className="text-margin">
          Convite indisponível
        </ChapterLabel>
        <h1 className="mt-2 font-serif text-2xl font-normal text-ink-strong">
          {invalidReason}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Solicite um novo link de convite à moderação do clube para participar.
        </p>
        <div className="mt-6">
          <Link href="/" className={buttonClasses("outline", "md")}>
            Voltar ao início
          </Link>
        </div>
      </PageCard>
    );
  }

  const callbackUrl = encodeURIComponent(`/c/${clubSlug}/convite/${token}`);

  return (
    <PageCard padding="lg" stack dogEar>
      <ChapterLabel>Convite para leitura coletiva</ChapterLabel>
      <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-ink-strong">
        {clubName ?? "Clube de leitura"}
      </h1>
      {clubDescription && (
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {clubDescription}
        </p>
      )}
      {memberCount !== null && (
        <Footnote className="mt-3 block">
          <span className="tabular-nums">{memberCount}</span>{" "}
          {memberCount === 1 ? "leitor ativo" : "leitores ativos"}
        </Footnote>
      )}

      {error && <FormError className="mt-4">{error}</FormError>}

      <div className="mt-6 border-t border-rule pt-5">
        {!isLoggedIn ? (
          <Link
            href={`/entrar?callbackUrl=${callbackUrl}`}
            className={buttonClasses("primary", "md")}
          >
            Entrar para aceitar convite
          </Link>
        ) : (
          <Button
            variant="primary"
            disabled={isPending}
            onClick={() => {
              setError(null);
              startTransition(async () => {
                const res = await acceptInviteAction(token);
                if (!res.ok) {
                  setError(res.error);
                  return;
                }
                router.push(`/c/${res.data.clubSlug}`);
              });
            }}
          >
            {isPending ? "Entrando no clube..." : "Aceitar convite e entrar"}
          </Button>
        )}
      </div>
    </PageCard>
  );
}
