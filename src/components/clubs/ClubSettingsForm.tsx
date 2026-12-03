"use client";

import type { ClubPrivacy } from "@prisma/client";
import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ChangeEvent, useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ChapterLabel } from "@/components/ui/ChapterLabel";
import { FormError } from "@/components/ui/FormError";
import { Input } from "@/components/ui/Input";
import { PageCard } from "@/components/ui/PageCard";
import { slugify } from "@/lib/slug";
import {
  deleteClubAction,
  updateClubSettingsAction,
} from "@/modules/clubs/club.actions";

interface ClubSettingsFormProps {
  club: {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    rules: string | null;
    avatarUrl: string | null;
    privacy: ClubPrivacy;
  };
  canDelete: boolean;
}

export function ClubSettingsForm({ club, canDelete }: ClubSettingsFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(club.name);
  const [slug, setSlug] = useState(club.slug);
  const [description, setDescription] = useState(club.description ?? "");
  const [rules, setRules] = useState(club.rules ?? "");
  const [avatarUrl, setAvatarUrl] = useState(club.avatarUrl ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const [privacy, setPrivacy] = useState<ClubPrivacy>(club.privacy);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setSaved(false);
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
    setSaved(false);

    startTransition(async () => {
      const res = await updateClubSettingsAction({
        clubId: club.id,
        name,
        slug,
        description: description || undefined,
        rules: rules || undefined,
        avatarUrl: avatarUrl || null,
        privacy,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSaved(true);
      if (res.data.slug !== club.slug) {
        router.push(`/c/${res.data.slug}/configuracoes`);
      } else {
        router.refresh();
      }
    });
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const res = await deleteClubAction(club.id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push("/");
    });
  }

  return (
    <div className="space-y-6">
      <PageCard padding="lg" stack>
        <ChapterLabel>Configurações do clube</ChapterLabel>
        <h2 className="mt-1 font-serif text-2xl font-normal text-ink-strong">
          Identidade e privacidade
        </h2>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && <FormError>{error}</FormError>}
          {saved && (
            <div
              role="status"
              className="border-l-2 border-ink bg-paper-shade px-3.5 py-2.5 text-sm text-ink"
            >
              Alterações salvas com sucesso.
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-sm font-medium text-ink-strong">
              Foto de perfil do clube
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar
                src={avatarUrl || null}
                alt={name || club.name}
                fallback={name || club.name}
                size="lg"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] border border-rule bg-paper-raised px-3.5 py-2 text-xs font-medium text-ink-strong transition hover:bg-paper-shade/60">
                  <Upload className="h-4 w-4 text-ink" aria-hidden="true" />
                  <span>
                    {isUploading ? "Enviando..." : "Trocar imagem"}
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
                    Remover foto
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
              htmlFor="settings-name"
              className="block text-sm font-medium text-ink-strong"
            >
              Nome do clube
            </label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={3}
              maxLength={80}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="settings-slug"
              className="block text-sm font-medium text-ink-strong"
            >
              Endereço (slug)
            </label>
            <div className="flex items-center gap-2">
              <span className="font-serif text-sm italic text-ink-faint">
                /c/
              </span>
              <Input
                id="settings-slug"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                required
                minLength={3}
                maxLength={60}
              />
            </div>
            <p className="text-xs text-ink-faint">
              Endereços antigos redirecionam automaticamente (HTTP 301).
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="settings-description"
              className="block text-sm font-medium text-ink-strong"
            >
              Apresentação
            </label>
            <textarea
              id="settings-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={1000}
              className="w-full rounded-[2px] border border-rule border-b-2 border-b-ink-faint/60 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong transition-colors focus:border-ink focus:border-b-ink focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="settings-rules"
              className="block text-sm font-medium text-ink-strong"
            >
              Combinados e regras
            </label>
            <textarea
              id="settings-rules"
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              rows={3}
              maxLength={2000}
              className="w-full rounded-[2px] border border-rule border-b-2 border-b-ink-faint/60 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong transition-colors focus:border-ink focus:border-b-ink focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="settings-privacy"
              className="block text-sm font-medium text-ink-strong"
            >
              Nível de privacidade
            </label>
            <select
              id="settings-privacy"
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as ClubPrivacy)}
              className="h-10 w-full rounded-[2px] border border-rule border-b-2 border-b-ink-faint/60 bg-paper-raised px-3.5 text-sm text-ink-strong transition-colors focus:border-ink focus:border-b-ink focus:outline-none"
            >
              <option value="PUBLIC">Público (aberto e indexável)</option>
              <option value="RESTRICTED">
                Restrito (visível, entrada com aprovação)
              </option>
              <option value="PRIVATE">
                Privado (oculto, entrada apenas por convite)
              </option>
            </select>
          </div>

          <div className="flex justify-end border-t border-rule pt-4">
            <Button
              type="submit"
              variant="primary"
              disabled={isPending || isUploading}
            >
              {isPending ? "Salvando..." : "Salvar alterações"}
            </Button>
          </div>
        </form>
      </PageCard>

      {canDelete && (
        <PageCard padding="lg">
          <ChapterLabel className="text-margin">Encerramento</ChapterLabel>
          <h3 className="mt-1 font-serif text-xl font-normal text-ink-strong">
            Excluir este clube
          </h3>
          <p className="mt-2 text-sm text-ink-soft">
            O clube deixará de ficar acessível para todos os membros e sairá das
            páginas de livros.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!confirmDelete ? (
              <Button
                type="button"
                variant="danger"
                disabled={isPending}
                onClick={() => setConfirmDelete(true)}
              >
                Excluir clube
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="danger"
                  disabled={isPending}
                  onClick={handleDelete}
                >
                  {isPending ? "Excluindo..." : "Confirmar exclusão definitiva"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancelar
                </Button>
              </>
            )}
          </div>
        </PageCard>
      )}
    </div>
  );
}
