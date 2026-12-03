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
    <Suspense fallback={<div className="min-h-screen" />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
