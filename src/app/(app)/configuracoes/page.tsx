import Link from 'next/link';
import { X } from 'lucide-react';
import { requireAuth } from '@/lib/session';
import { SettingsForm } from './settings-form';

export default async function ConfiguracoesPage() {
  const user = await requireAuth();
  const backHref = user.username ? `/u/${user.username}` : '/';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/20 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-xl sm:p-8"
      >
        <Link
          href={backHref}
          aria-label="Fechar configurações"
          className="absolute right-5 top-5 rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </Link>

        <h1 id="settings-modal-title" className="text-2xl font-bold text-stone-900">
          Configurações do perfil
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Gerencie suas informações públicas e privacidade da estante.
        </p>

        <SettingsForm
          initialName={user.name ?? ''}
          initialBio={user.bio ?? ''}
          initialImage={user.image ?? ''}
          initialIsPublicShelf={user.isPublicShelf}
        />
      </div>
    </div>
  );
}
