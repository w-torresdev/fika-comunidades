"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerUser, type AuthActionState } from "@/app/(auth)/actions";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { FormError } from "@/components/ui/FormError";

const initialState: AuthActionState = {};

export default function CadastroPage() {
  const [state, formAction, isPending] = useActionState(
    registerUser,
    initialState,
  );

  return (
    <main className="page-stack relative border border-rule bg-paper-raised p-7 sm:p-9">
      <span className="dog-ear" aria-hidden="true" />
      <ChapterLabel className="text-ink">Novo leitor</ChapterLabel>
      <h1 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-ink-strong">
        Criar conta
      </h1>
      <p className="mt-1 text-sm text-ink-soft">Leva menos de um minuto.</p>

      <div className="mt-6">
        <GoogleSignInButton />
        <div className="my-5 flex items-center gap-3 font-serif text-[14px] italic text-ink-faint">
          <span className="h-px flex-1 bg-rule" />
          <span>ou</span>
          <span className="h-px flex-1 bg-rule" />
        </div>
      </div>

      <form action={formAction} className="space-y-4">
        {state.error && (
          <FormError>
            {state.error}
          </FormError>
        )}

        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-ink-strong"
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
            className="block text-sm font-medium text-ink-strong"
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
            className="block text-sm font-medium text-ink-strong"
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

      <p className="mt-6 text-center text-sm text-ink-soft">
        Já tem conta?{" "}
        <Link
          href="/entrar"
          className="font-semibold text-ink underline underline-offset-4 hover:text-ink"
        >
          Entrar
        </Link>
      </p>
    </main>
  );
}
