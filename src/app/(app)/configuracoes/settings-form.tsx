'use client';

import { useActionState, useState, type ChangeEvent } from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';
import { updateProfileSettings, logoutAction, type AuthActionState } from '@/app/(auth)/actions';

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
  const [state, formAction, isPending] = useActionState(updateProfileSettings, initialState);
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
      body.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadError(data.error ?? 'Erro ao enviar imagem.');
        return;
      }
      setImageUrl(data.url);
    } catch {
      setUploadError('Erro ao enviar imagem.');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <form action={formAction} className="space-y-4">
        {state.error && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </div>
        )}
        {state.success && (
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {state.success}
          </div>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-stone-700">
            Nome
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            defaultValue={initialName}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-stone-700">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            maxLength={280}
            defaultValue={initialBio}
            className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
            placeholder="Conte sobre seus gêneros favoritos..."
          />
        </div>

        <div>
          <label htmlFor="image" className="block text-sm font-medium text-stone-700">
            Foto de perfil
          </label>
          <div className="mt-2 flex items-center gap-4">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Prévia do avatar"
                width={56}
                height={56}
                className="h-14 w-14 shrink-0 rounded-full border border-stone-200 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-stone-200 text-lg font-semibold text-stone-700">
                {(initialName || 'F')[0]?.toUpperCase()}
              </div>
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{isUploading ? 'Enviando...' : 'Escolher imagem'}</span>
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
            <p className="mt-1.5 text-xs text-red-600">{uploadError}</p>
          )}
          <input
            id="image"
            name="image"
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
            placeholder="Ou cole a URL da imagem (https://...)"
          />
        </div>

        <label className="flex items-center gap-3 pt-2">
          <input
            type="checkbox"
            name="isPublicShelf"
            defaultChecked={initialIsPublicShelf}
            className="h-4 w-4 rounded border-stone-300 text-stone-900"
          />
          <span className="text-sm text-stone-700">
            Tornar minha estante de leitura pública no perfil
          </span>
        </label>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-50"
        >
          {isPending ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </form>

      <div className="border-t border-stone-200 pt-6">
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
          >
            Sair da conta
          </button>
        </form>
      </div>
    </div>
  );
}
