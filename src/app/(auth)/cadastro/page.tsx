'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Coffee } from 'lucide-react';
import { registerUser, type AuthActionState } from '@/app/(auth)/actions';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

const initialState: AuthActionState = {};

export default function CadastroPage() {
  const [state, formAction, isPending] = useActionState(registerUser, initialState);

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Criar conta</h1>
        <p className="mt-1 text-sm text-stone-600">
          Leva menos de um minuto.
        </p>

        <div className="mt-6">
          <GoogleSignInButton />
          <div className="my-4 flex items-center gap-3 text-xs text-stone-400">
            <span className="h-px flex-1 bg-stone-200" />
            <span>ou</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>
        </div>

        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {state.error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-stone-700">
              Nome
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              minLength={2}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
              placeholder="Seu nome"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
              placeholder="voce@exemplo.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-stone-700">
              Senha (mínimo 8 caracteres)
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-amber-800 px-4 py-2.5 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-amber-900 disabled:opacity-50"
          >
            {isPending ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Já tem conta?{' '}
          <Link href="/entrar" className="font-semibold text-amber-900 underline">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
