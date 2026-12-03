import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { PageCard } from "@/components/ui/PageCard";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { DropCap } from "@/components/ui/DropCap";
import { Footnote } from "@/components/ui/Footnote";
import { ReadingProgress } from "@/components/ui/ReadingProgress";
import { SpoilerVeil } from "@/components/ui/SpoilerVeil";
import { MarginNote } from "@/components/ui/MarginNote";
import { Highlight } from "@/components/ui/Highlight";
import { MarginRule } from "@/components/ui/MarginRule";
import { FormError } from "@/components/ui/FormError";
import { BookCover } from "@/components/ui/BookCover";
import { Avatar } from "@/components/ui/Avatar";

export const metadata: Metadata = {
  title: "Kit Marginália",
  robots: { index: false, follow: false },
};

const PALETTE = [
  { token: "paper", cls: "bg-paper" },
  { token: "paper-raised", cls: "bg-paper-raised" },
  { token: "paper-shade", cls: "bg-paper-shade" },
  { token: "rule", cls: "bg-rule" },
  { token: "ink-strong", cls: "bg-ink-strong" },
  { token: "ink", cls: "bg-ink" },
  { token: "ink-soft", cls: "bg-ink-soft" },
  { token: "ink-faint", cls: "bg-ink-faint" },
  { token: "margin", cls: "bg-margin" },
  { token: "highlighter", cls: "bg-highlighter" },
  { token: "highlighter-soft", cls: "bg-highlighter-soft" },
];

function Section({ title, chapter, children }: { title: string; chapter: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-rule py-10">
      <ChapterLabel>{chapter}</ChapterLabel>
      <h2 className="mt-1 font-serif text-3xl tracking-tight">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function KitPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <MarginRule>
        <BrandMark size="lg" />
        <h1 className="mt-6 font-serif text-5xl tracking-tight">Kit Marginália</h1>
        <p className="mt-2 max-w-xl text-ink-soft">
          Referência viva dos tokens e componentes. Só existe em desenvolvimento.
        </p>

        <Section chapter="Capítulo I — o papel e a tinta" title="Paleta">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PALETTE.map((c) => (
              <div key={c.token}>
                <div className={`h-16 border border-rule ${c.cls}`} />
                <p className="mt-1.5 text-xs font-semibold">{c.token}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section chapter="Capítulo II — as letras" title="Tipografia">
          <p className="font-serif text-4xl tracking-tight">Newsreader — títulos e leitura longa</p>
          <p className="mt-3 text-base">Plus Jakarta Sans — interface, botões, formulários.</p>
          <p className="mt-3 font-hand text-2xl text-ink">Caveat — só para notas na margem</p>
          <DropCap className="mt-6 max-w-xl font-serif text-lg leading-relaxed text-ink-soft">
            Era uma vez um clube que lia junto, página por página, conversando na margem
            sem estragar o final de ninguém.
          </DropCap>
          <Footnote className="mt-4">lendo agora · 48 membros</Footnote>
        </Section>

        <Section chapter="Capítulo III — os gestos" title="Botões, campos e etiquetas">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="ink">Ink</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button isLoading>Salvando</Button>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
          </div>
          <div className="mt-6 grid max-w-xl gap-3">
            <Input placeholder="Seu e-mail" />
            <Input placeholder="Com erro" hasError />
            <Input placeholder="Desabilitado" disabled />
            <FormError>E-mail ou senha incorretos.</FormError>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="ink">Público</Badge>
            <Badge variant="margin">Privado</Badge>
            <Badge variant="highlight">Lendo</Badge>
          </div>
          <div className="mt-6 flex items-end gap-4">
            <BookCover title="Torto Arado" author="Itamar Vieira Junior" size="md" />
            <BookCover title="A Paixão Segundo G.H." size="sm" />
            <Avatar alt="Alice" size="lg" />
            <Avatar alt="Bruno" size="md" />
          </div>
        </Section>

        <Section chapter="Capítulo IV — as folhas" title="PageCard">
          <div className="grid gap-6 sm:grid-cols-3">
            <PageCard>Folha simples</PageCard>
            <PageCard stack>Com pilha de folhas</PageCard>
            <a href="#" className="group block">
              <PageCard dogEar stack>
                <Footnote>lendo agora · 48 membros</Footnote>
                <h3 className="mt-1 font-serif text-xl">Clube das Terças</h3>
                <p className="text-sm text-ink-soft">Torto Arado — passe o mouse</p>
              </PageCard>
            </a>
          </div>
        </Section>

        <Section chapter="Capítulo V — onde você está" title="Progresso e spoiler">
          <div className="grid max-w-xl gap-6">
            <ReadingProgress current={145} total={262} />
            <ReadingProgress current={300} total={262} />
            <ReadingProgress current={12} total={null} />
            <SpoilerVeil page={180} action={<Button size="sm" variant="outline">Revelar</Button>} />
            <SpoilerVeil chapter={8} />
            <SpoilerVeil />
          </div>
        </Section>

        <Section chapter="Capítulo VI — vitrine × app" title="Onde o rabisco entra">
          <div className="grid gap-8 lg:grid-cols-2">
            <PageCard padding="lg" className="overflow-hidden">
              <ChapterLabel>Vitrine — home, perfil público</ChapterLabel>
              <MarginNote arrow="down-right" className="absolute right-6 top-6">
                sem spoilers!
              </MarginNote>
              <h3 className="mt-3 font-serif text-4xl leading-tight tracking-tight">
                Leia junto.
                <br />
                <Highlight>Converse na margem.</Highlight>
              </h3>
              <p className="mt-3 text-ink-soft">Notas à mão e marca-texto animado.</p>
            </PageCard>
            <PageCard padding="lg">
              <ChapterLabel>App — formulários, configurações</ChapterLabel>
              <h3 className="mt-3 font-serif text-3xl tracking-tight">Papel limpo</h3>
              <p className="mt-3 text-ink-soft">Sem caligrafia, sem animação de marca-texto.</p>
              <div className="mt-4 grid gap-3">
                <Input placeholder="Nome de exibição" />
                <Button className="justify-self-start">Salvar</Button>
              </div>
            </PageCard>
          </div>
        </Section>
      </MarginRule>
    </main>
  );
}
