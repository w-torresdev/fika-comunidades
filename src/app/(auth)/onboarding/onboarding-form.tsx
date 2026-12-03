'use client';

import { useActionState } from 'react';
import { completeOnboarding, type AuthActionState } from '@/app/(auth)/actions';

const initialState: AuthActionState = {};

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(completeOnboarding, initialState);

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {state.error && (
        <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="username" className="block text-sm font-medium text-stone-700">
          Username
        </label>
        <div className="mt-1 flex items-center rounded-lg border border-stone-300 px-3 py-2 focus-within:border-stone-900">
          <span className="text-sm text-stone-400">@</span>
          <input
            id="username"
            name="username"
            type="text"
            required
            minLength={3}
            maxLength={24}
            pattern="[a-z0-9_]+"
            className="ml-1 w-full bg-white text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none"
            placeholder="alice_leitora"
          />
        </div>
        <p className="mt-1 text-xs text-stone-500">
          Apenas letras minúsculas, números e underscore (_).
        </p>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-50"
      >
        {isPending ? 'Salvando...' : 'Concluir cadastro'}
      </button>
    </form>
  );
}
