import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { OnboardingForm } from "./onboarding-form";
import { ChapterLabel } from "@/components/ui/ChapterLabel";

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
    <main className="page-stack relative border border-rule bg-paper-raised p-7 sm:p-9">
      <span className="dog-ear" aria-hidden="true" />
      <ChapterLabel className="text-ink">Último passo</ChapterLabel>
      <h1 className="mt-1.5 font-serif text-3xl font-normal tracking-tight text-ink-strong">
        Escolha seu @username
      </h1>
      <p className="mt-1.5 text-sm text-ink-soft">
        Ele será usado no endereço do seu perfil público (`/u/seu_username`).
      </p>
      <Suspense
        fallback={
          <div className="mt-6 h-32 animate-pulse rounded-[3px] bg-paper-shade" />
        }
      >
        <OnboardingContent />
      </Suspense>
    </main>
  );
}
