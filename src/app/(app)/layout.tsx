import { Suspense } from 'react';
import { requireAuth } from '@/lib/session';

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return <div className="min-h-screen">{children}</div>;
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-700 border-t-transparent" />
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
