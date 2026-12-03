import { Suspense } from "react";
import { requireAuth } from "@/lib/session";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return <div className="flex-1">{children}</div>;
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto flex flex-1 max-w-4xl items-center justify-center px-4">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        }
      >
        <AuthenticatedShell>{children}</AuthenticatedShell>
      </Suspense>
      <Footer />
    </div>
  );
}
