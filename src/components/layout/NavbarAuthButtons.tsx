'use client';

import { useState } from 'react';
import { AuthModal } from '@/components/auth/AuthModal';

export function NavbarAuthButtons() {
  const [modalTab, setModalTab] = useState<'login' | 'register' | null>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => setModalTab('login')}
        className="rounded-md px-2.5 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-200/60 hover:text-stone-900"
      >
        Entrar
      </button>
      <button
        type="button"
        onClick={() => setModalTab('register')}
        className="rounded-md bg-amber-800 px-3 py-1.5 text-sm font-medium text-stone-50 transition-colors hover:bg-amber-900"
      >
        Criar conta
      </button>

      <AuthModal
        isOpen={modalTab !== null}
        initialTab={modalTab ?? 'login'}
        onClose={() => setModalTab(null)}
      />
    </>
  );
}
