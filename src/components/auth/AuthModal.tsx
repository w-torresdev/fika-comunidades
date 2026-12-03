"use client";

import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { GoogleSignInButton } from "@/components/auth/GoogleSignInButton";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  loginWithCredentials,
  registerUser,
  type AuthActionState,
} from "@/app/(auth)/actions";
import { FormError } from "@/components/ui/FormError";

type AuthModalProps = {
  isOpen: boolean;
  initialTab?: "login" | "register";
  onClose: () => void;
};

const initialState: AuthActionState = {};

const subscribeNoop = () => () => {};

export function AuthModal({
  isOpen,
  initialTab = "login",
  onClose,
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
  // Portal só no cliente: false no SSR, true após a hidratação, sem setState em effect.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  // Ao abrir (ou trocar a aba inicial com o modal aberto), volta para a aba pedida.
  // Ajuste de estado durante o render, em vez de effect: https://react.dev/learn/you-might-not-need-an-effect
  const [prevOpenKey, setPrevOpenKey] = useState({ isOpen, initialTab });
  if (prevOpenKey.isOpen !== isOpen || prevOpenKey.initialTab !== initialTab) {
    setPrevOpenKey({ isOpen, initialTab });
    if (isOpen) setTab(initialTab);
  }

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-strong/25 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[3px] border border-rule bg-paper-raised p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <BrandMark size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-[3px] p-1.5 text-ink-faint transition hover:bg-paper-shade hover:text-ink-strong"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex gap-1.5 rounded-[3px] bg-paper-shade p-1">
          <button
            type="button"
            onClick={() => setTab("login")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
              tab === "login"
                ? "bg-paper-raised text-ink-strong shadow-xs"
                : "text-ink-soft hover:text-ink-strong"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setTab("register")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
              tab === "register"
                ? "bg-paper-raised text-ink-strong shadow-xs"
                : "text-ink-soft hover:text-ink-strong"
            }`}
          >
            Criar conta
          </button>
        </div>

        <div className="mt-5">
          <GoogleSignInButton />
          <div className="my-4 flex items-center gap-3 font-serif text-[14px] italic text-ink-faint">
            <span className="h-px flex-1 bg-rule" />
            <span>ou</span>
            <span className="h-px flex-1 bg-rule" />
          </div>
        </div>

        {tab === "login" ? (
          <form action={loginAction} className="space-y-4">
            {loginState.error && (
              <FormError>
                {loginState.error}
              </FormError>
            )}

            <div>
              <label
                htmlFor="modal-login-email"
                className="block text-sm font-medium text-ink-strong"
              >
                Email
              </label>
              <Input
                id="modal-login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                hasError={Boolean(loginState.error)}
                className="mt-1.5"
                placeholder="voce@exemplo.com"
              />
            </div>

            <div>
              <label
                htmlFor="modal-login-password"
                className="block text-sm font-medium text-ink-strong"
              >
                Senha
              </label>
              <Input
                id="modal-login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                hasError={Boolean(loginState.error)}
                className="mt-1.5"
              />
            </div>

            <Button
              type="submit"
              variant="ink"
              size="lg"
              isLoading={isLoginPending}
              className="w-full"
            >
              {isLoginPending ? "Entrando..." : "Entrar"}
            </Button>
          </form>
        ) : (
          <form action={registerAction} className="space-y-4">
            {registerState.error && (
              <FormError>
                {registerState.error}
              </FormError>
            )}

            <div>
              <label
                htmlFor="modal-register-name"
                className="block text-sm font-medium text-ink-strong"
              >
                Nome
              </label>
              <Input
                id="modal-register-name"
                name="name"
                type="text"
                required
                minLength={2}
                className="mt-1.5"
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label
                htmlFor="modal-register-email"
                className="block text-sm font-medium text-ink-strong"
              >
                Email
              </label>
              <Input
                id="modal-register-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="mt-1.5"
                placeholder="voce@exemplo.com"
              />
            </div>

            <div>
              <label
                htmlFor="modal-register-password"
                className="block text-sm font-medium text-ink-strong"
              >
                Senha (mínimo 8 caracteres)
              </label>
              <Input
                id="modal-register-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-1.5"
              />
            </div>

            <Button
              type="submit"
              variant="ink"
              size="lg"
              isLoading={isRegisterPending}
              className="w-full"
            >
              {isRegisterPending ? "Criando conta..." : "Criar conta"}
            </Button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
