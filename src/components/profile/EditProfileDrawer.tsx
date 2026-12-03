'use client';

import { useEffect, useState } from 'react';
import { Settings, X } from 'lucide-react';
import { SettingsForm } from '@/app/(app)/configuracoes/settings-form';

type EditProfileDrawerProps = {
  initialName: string;
  initialBio: string;
  initialImage: string;
  initialIsPublicShelf: boolean;
};

export function EditProfileDrawer({
  initialName,
  initialBio,
  initialImage,
  initialIsPublicShelf,
}: EditProfileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        Editar perfil
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-stone-900/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-profile-title"
            className="h-full w-full max-w-md overflow-y-auto border-l border-stone-200 bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="drawer-profile-title" className="text-xl font-bold text-stone-900">
                Configurações do perfil
              </h2>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar"
                className="rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <SettingsForm
              initialName={initialName}
              initialBio={initialBio}
              initialImage={initialImage}
              initialIsPublicShelf={initialIsPublicShelf}
            />
          </aside>
        </div>
      )}
    </>
  );
}
