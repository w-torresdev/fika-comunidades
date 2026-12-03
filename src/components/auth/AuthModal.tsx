'use client';

import { useActionState, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Coffee, X } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import {
  loginWithCredentials,
  registerUser,
  type AuthActionState,
} from '@/app/(auth)/actions';

type AuthModalProps = {
  isOpen: boolean;
  initialTab?: 'login' | 'register';
  onClose: () => void;
};

const initialState: AuthActionState = {};

export function AuthModal({
  isOpen,
  initialTab = 'login',
  onClose,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);
  const [loginState, loginAction, isLoginPending] = useActionState(
    loginWithCredentials,
    initialState,
  );
  const [registerState, registerAction, isRegisterPending] = useActionState(
    registerUser,
    initialState,
  );

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/20 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-stone-200 bg-white p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-5 top-5 rounded-full p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mt-2 flex gap-2 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
              tab === 'login'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
              tab === 'register'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Criar conta
          </button>
        </div>

        <div className="mt-4">
          <GoogleSignInButton />
          <div className="my-4 flex items-center gap-3 text-xs text-stone-400">
            <span className="h-px flex-1 bg-stone-200" />
            <span>ou</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>
        </div>

        {tab === 'login' ? (
          <form action={loginAction} className="mt-5 space-y-4">
            {loginState.error && (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {loginState.error}
              </div>
            )}

            <div>
              <label htmlFor="modal-login-email" className="block text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                id="modal-login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>

            <div>
              <label htmlFor="modal-login-password" className="block text-sm font-medium text-stone-700">
                Senha
              </label>
              <input
                id="modal-login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoginPending}
              className="w-full rounded-xl bg-amber-800 px-4 py-2.5 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-amber-900 disabled:opacity-50"
            >
              {isLoginPending ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        ) : (
          <form action={registerAction} className="mt-5 space-y-4">
            {registerState.error && (
              <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {registerState.error}
              </div>
            )}

            <div>
              <label htmlFor="modal-reg-name" className="block text-sm font-medium text-stone-700">
                Nome
              </label>
              <input
                id="modal-reg-name"
                name="name"
                type="text"
                required
                minLength={2}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label htmlFor="modal-reg-email" className="block text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                id="modal-reg-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
                placeholder="voce@exemplo.com"
              />
            </div>

            <div>
              <label htmlFor="modal-reg-password" className="block text-sm font-medium text-stone-700">
                Senha (mínimo 8 caracteres)
              </label>
              <input
                id="modal-reg-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isRegisterPending}
              className="w-full rounded-xl bg-amber-800 px-4 py-2.5 text-sm font-semibold text-stone-50 shadow-sm transition hover:bg-amber-900 disabled:opacity-50"
            >
              {isRegisterPending ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
