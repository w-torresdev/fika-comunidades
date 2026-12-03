import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { OnboardingForm } from './onboarding-form';

async function OnboardingContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/entrar');
  }

  if (user.username) {
    redirect(`/u/${user.username}`);
  }

  return <OnboardingForm />;
}

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">Escolha seu @username</h1>
        <p className="mt-1 text-sm text-stone-600">
          Ele será usado no endereço do seu perfil público (`/u/seu_username`).
        </p>
        <Suspense fallback={<div className="mt-6 h-32 animate-pulse rounded-lg bg-stone-100" />}>
          <OnboardingContent />
        </Suspense>
      </div>
    </main>
  );
}
