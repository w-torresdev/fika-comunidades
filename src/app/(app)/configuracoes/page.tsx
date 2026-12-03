import { requireAuth } from '@/lib/session';
import { SettingsForm } from './settings-form';

export default async function ConfiguracoesPage() {
  const user = await requireAuth();

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-stone-900">Configurações do perfil</h1>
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
    </main>
  );
}
