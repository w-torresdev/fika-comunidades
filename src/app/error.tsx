"use client";

import { useEffect } from "react";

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
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold text-stone-900">
        Algo deu errado por aqui
      </h1>
      <p className="mt-2 text-stone-600">
        Não foi possível carregar esta página no momento.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 rounded-md bg-amber-800 px-4 py-2 text-sm font-medium text-stone-50 transition-colors hover:bg-amber-900"
      >
        Tentar novamente
      </button>
    </main>
  );
}
