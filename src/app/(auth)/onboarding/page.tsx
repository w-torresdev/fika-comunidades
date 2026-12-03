import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { OnboardingForm } from "./onboarding-form";

async function OnboardingContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/entrar");
  }

  if (user.username) {
    redirect(`/u/${user.username}`);
  }

  return <OnboardingForm />;
}

export default function OnboardingPage() {
  return (
    <main className="rounded-xl border border-border-warm bg-surface p-7 sm:p-9">
      <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
        Último passo
      </p>
      <h1 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-foreground">
        Escolha seu @username
      </h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Ele será usado no endereço do seu perfil público (`/u/seu_username`).
      </p>
      <Suspense
        fallback={
          <div className="mt-6 h-32 animate-pulse rounded-lg bg-surface-subtle" />
        }
      >
        <OnboardingContent />
      </Suspense>
    </main>
  );
}
