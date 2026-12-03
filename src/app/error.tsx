"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
        INTERRUPÇÃO DE LEITURA
      </p>
      <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
        Algo deu errado por aqui
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        Não foi possível carregar esta página no momento.
      </p>
      <Button type="button" variant="ink" size="lg" onClick={reset} className="mt-7">
        Tentar novamente
      </Button>
    </main>
  );
}
