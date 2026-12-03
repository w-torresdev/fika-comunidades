import type { Metadata } from "next";
import { CreateClubForm } from "@/components/clubs/CreateClubForm";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { MarginRule } from "@/components/ui/MarginRule";

export const metadata: Metadata = {
  title: "Novo Clube | Fika",
  robots: { index: false, follow: false },
};

export default function NewClubPage() {
  // Autenticação já é garantida pelo AuthenticatedShell em src/app/(app)/layout.tsx
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <MarginRule>
        <div className="space-y-6">
          <header className="space-y-2 border-b border-rule pb-6">
            <ChapterLabel>Capítulo I — fundação</ChapterLabel>
            <h1 className="font-serif text-3xl font-normal tracking-tight text-ink-strong sm:text-4xl">
              Fundar um novo clube de leitura
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-ink-soft">
              Escolha o nome, o endereço permanente e o nível de privacidade do
              espaço onde seu grupo vai ler e conversar sem spoilers.
            </p>
          </header>

          <CreateClubForm />
        </div>
      </MarginRule>
    </main>
  );
}
