"use client";

import { useActionState } from "react";
import { completeOnboarding, type AuthActionState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";

const initialState: AuthActionState = {};

export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    completeOnboarding,
    initialState
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {state.error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="username"
          className="block text-sm font-medium text-foreground"
        >
          Username
        </label>
        <div className="mt-1.5 flex items-center rounded-lg border border-border-warm bg-surface px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-accent">
          <span className="font-mono text-sm text-ink-faint">@</span>
          <input
            id="username"
            name="username"
            type="text"
            required
            minLength={3}
            maxLength={24}
            pattern="[a-z0-9_]+"
            className="ml-1.5 w-full bg-transparent text-sm text-foreground placeholder:text-ink-faint focus:outline-none"
            placeholder="alice_leitora"
          />
        </div>
        <p className="mt-1.5 font-mono text-[11px] text-ink-faint">
          Apenas letras minúsculas, números e underscore (_).
        </p>
      </div>

      <Button
        type="submit"
        variant="ink"
        size="lg"
        isLoading={isPending}
        className="w-full"
      >
        {isPending ? "Salvando..." : "Concluir cadastro"}
      </Button>
    </form>
  );
}
