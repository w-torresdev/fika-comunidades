"use client";

import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/FormError";
import { Input } from "@/components/ui/Input";
import { PageCard } from "@/components/ui/PageCard";
import { slugify } from "@/lib/slug";
import { createClubAction } from "@/modules/clubs/club.actions";

const PRIVACY_OPTIONS = [
  {
    value: "PUBLIC" as const,
    label: "Público",
    description: "Qualquer leitor pode encontrar, ler discussões e entrar.",
  },
  {
    value: "RESTRICTED" as const,
    label: "Restrito",
    description: "Visível na busca, mas novos membros passam por aprovação.",
  },
  {
    value: "PRIVATE" as const,
    label: "Privado",
    description: "Invisível para não-membros. Entrada apenas por convite.",
  },
];

export function CreateClubForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [privacy, setPrivacy] = useState<"PUBLIC" | "RESTRICTED" | "PRIVATE">(
    "PUBLIC",
  );
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  }

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Erro ao enviar imagem.");
        return;
      }
      setAvatarUrl(data.url);
    } catch {
      setError("Erro ao enviar imagem.");
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createClubAction({
        name,
        slug: slug || undefined,
        description: description || undefined,
        rules: rules || undefined,
        avatarUrl: avatarUrl || null,
        privacy,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      router.push(`/c/${result.data.slug}`);
    });
  }

  return (
    <PageCard padding="lg" stack>
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && <FormError>{error}</FormError>}

        <div className="space-y-2">
          <span className="block text-sm font-medium text-ink-strong">
            Foto de perfil do clube (opcional)
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <Avatar
              src={avatarUrl || null}
              alt={name || "Prévia do clube"}
              fallback={name || "C"}
              size="lg"
            />
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] border border-rule bg-paper-raised px-3.5 py-2 text-xs font-medium text-ink-strong transition hover:bg-paper-shade/60">
                <Upload className="h-4 w-4 text-ink" aria-hidden="true" />
                <span>
                  {isUploading ? "Enviando..." : "Escolher imagem"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleAvatarUpload}
                  disabled={isUploading || isPending}
                  className="sr-only"
                />
              </label>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isUploading || isPending}
                  onClick={() => setAvatarUrl("")}
                >
                  Remover
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-ink-faint">
            JPG, PNG, WebP ou GIF até 5MB.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="club-name"
            className="block text-sm font-medium text-ink-strong"
          >
            Nome do clube
          </label>
          <Input
            id="club-name"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Ex: Clube de Ficção Científica"
            required
            minLength={3}
            maxLength={80}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="club-slug"
            className="block text-sm font-medium text-ink-strong"
          >
            Endereço do clube
          </label>
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm italic text-ink-faint">
              /c/
            </span>
            <Input
              id="club-slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="clube-de-ficcao-cientifica"
              required
              minLength={3}
              maxLength={60}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="club-description"
            className="block text-sm font-medium text-ink-strong"
          >
            Apresentação
          </label>
          <textarea
            id="club-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Sobre o que vocês gostam de ler e conversar?"
            className="w-full rounded-[2px] border border-rule border-b-2 border-b-ink-faint/60 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong placeholder:text-ink-faint transition-colors focus:border-ink focus:border-b-ink focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="club-rules"
            className="block text-sm font-medium text-ink-strong"
          >
            Combinados e regras de convivência (opcional)
          </label>
          <textarea
            id="club-rules"
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Ex: Sempre indique a página ao comentar acontecimentos da trama."
            className="w-full rounded-[2px] border border-rule border-b-2 border-b-ink-faint/60 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong placeholder:text-ink-faint transition-colors focus:border-ink focus:border-b-ink focus:outline-none"
          />
        </div>

        <fieldset className="space-y-3">
          <legend className="block text-sm font-medium text-ink-strong">
            Privacidade do clube
          </legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {PRIVACY_OPTIONS.map((option) => {
              const selected = privacy === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPrivacy(option.value)}
                  className={`rounded-[3px] border p-3.5 text-left transition-colors ${
                    selected
                      ? "border-ink bg-paper-shade"
                      : "border-rule bg-paper-raised hover:bg-paper-shade/60"
                  }`}
                >
                  <div className="font-serif text-base font-normal text-ink-strong">
                    {option.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex justify-end gap-3 border-t border-rule pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isPending || isUploading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isPending || isUploading}
          >
            {isPending ? "Criando..." : "Fundar clube"}
          </Button>
        </div>
      </form>
    </PageCard>
  );
}
