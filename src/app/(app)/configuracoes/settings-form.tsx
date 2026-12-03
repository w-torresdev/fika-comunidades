"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { Upload } from "lucide-react";
import {
  updateProfileSettings,
  logoutAction,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FormError } from "@/components/ui/FormError";

type SettingsFormProps = {
  initialName: string;
  initialBio: string;
  initialImage: string;
  initialIsPublicShelf: boolean;
};

const initialState: AuthActionState = {};

export function SettingsForm({
  initialName,
  initialBio,
  initialImage,
  initialIsPublicShelf,
}: SettingsFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileSettings,
    initialState,
  );
  const [imageUrl, setImageUrl] = useState(initialImage);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error ?? "Erro ao enviar imagem.");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setUploadError("Erro ao enviar imagem.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <form action={formAction} className="space-y-4">
        {state.error && (
          <FormError>
            {state.error}
          </FormError>
        )}
        {state.success && (
          <div className="rounded-[3px] border border-ink/30 bg-paper-shade px-3.5 py-2.5 text-sm text-ink">
            {state.success}
          </div>
        )}

        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-ink-strong"
          >
            Nome
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            defaultValue={initialName}
            className="mt-1.5"
          />
        </div>

        <div>
          <label
            htmlFor="bio"
            className="block text-sm font-medium text-ink-strong"
          >
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            maxLength={280}
            defaultValue={initialBio}
            className="mt-1.5 w-full rounded-t-[3px] border border-b-2 border-rule border-b-ink-soft/40 bg-paper-raised px-3.5 py-2.5 text-sm text-ink-strong placeholder:text-ink-faint transition focus-visible:border-b-ink focus-visible:outline-none"
            placeholder="Conte sobre seus gêneros favoritos..."
          />
        </div>

        <div>
          <label
            htmlFor="image"
            className="block text-sm font-medium text-ink-strong"
          >
            Foto de perfil
          </label>
          <div className="mt-2 flex items-center gap-4">
            <Avatar
              src={imageUrl || null}
              alt="Prévia do avatar"
              fallback={initialName || "F"}
              size="lg"
            />
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] border border-rule bg-paper-raised px-3.5 py-2 text-xs font-medium text-ink-strong transition hover:bg-paper-shade/60">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{isUploading ? "Enviando..." : "Escolher imagem"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                disabled={isUploading}
                className="sr-only"
              />
            </label>
          </div>
          {uploadError && (
            <p className="mt-1.5 text-xs text-margin">{uploadError}</p>
          )}
          <Input
            id="image"
            name="image"
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="mt-2.5"
            placeholder="Ou cole a URL da imagem (https://...)"
          />
        </div>

        <label className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            name="isPublicShelf"
            defaultChecked={initialIsPublicShelf}
            className="h-4 w-4 rounded border-rule accent-ink"
          />
          <span className="text-sm text-ink-soft">
            Tornar minha estante de leitura pública no perfil
          </span>
        </label>

        <Button
          type="submit"
          variant="ink"
          size="lg"
          isLoading={isPending}
          className="w-full"
        >
          {isPending ? "Salvando..." : "Salvar alterações"}
        </Button>
      </form>

      <div className="border-t border-rule pt-5">
        <form action={logoutAction}>
          <Button type="submit" variant="outline" size="md" className="w-full">
            Sair da conta
          </Button>
        </form>
      </div>
    </div>
  );
}
