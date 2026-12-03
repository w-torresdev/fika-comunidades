"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerUser, type AuthActionState } from "@/app/(auth)/actions";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const initialState: AuthActionState = {};

export default function CadastroPage() {
  const [state, formAction, isPending] = useActionState(
    registerUser,
    initialState
  );

  return (
    <main className="rounded-xl border border-border-warm bg-surface p-7 sm:p-9">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
        Novo leitor
      </p>
      <h1 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-foreground">
        Criar conta
      </h1>
      <p className="mt-1 text-sm text-ink-muted">Leva menos de um minuto.</p>

      <div className="mt-6">
        <GoogleSignInButton />
        <div className="my-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          <span className="h-px flex-1 bg-border-warm" />
          <span>ou</span>
          <span className="h-px flex-1 bg-border-warm" />
        </div>
      </div>

      <form action={formAction} className="space-y-4">
        {state.error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            {state.error}
          </div>
        )}

        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-foreground"
          >
            Nome
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            className="mt-1.5"
            placeholder="Seu nome"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-foreground"
          >
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1.5"
            placeholder="voce@exemplo.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-foreground"
          >
            Senha (mínimo 8 caracteres)
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="mt-1.5"
          />
        </div>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          isLoading={isPending}
          className="w-full"
        >
          {isPending ? "Criando conta..." : "Criar conta"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Já tem conta?{" "}
        <Link
          href="/entrar"
          className="font-semibold text-accent underline underline-offset-4 hover:text-[#7c2d12]"
        >
          Entrar
        </Link>
      </p>
    </main>
  );
}
