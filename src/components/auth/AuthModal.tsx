"use client";

import { useActionState, useEffect, useState } from "react";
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

type AuthModalProps = {
  isOpen: boolean;
  initialTab?: "login" | "register";
  onClose: () => void;
};

const initialState: AuthActionState = {};

export function AuthModal({
  isOpen,
  initialTab = "login",
  onClose,
}: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "register">(initialTab);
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
    initialState
  );
  const [registerState, registerAction, isRegisterPending] = useActionState(
    registerUser,
    initialState
  );

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border-warm bg-surface p-7 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <BrandMark size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="rounded-lg p-1.5 text-ink-faint transition hover:bg-surface-subtle hover:text-foreground"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex gap-1.5 rounded-lg bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setTab("login")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
              tab === "login"
                ? "bg-surface text-foreground shadow-xs"
                : "text-ink-muted hover:text-foreground"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setTab("register")}
            className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
              tab === "register"
                ? "bg-surface text-foreground shadow-xs"
                : "text-ink-muted hover:text-foreground"
            }`}
          >
            Criar conta
          </button>
        </div>

        <div className="mt-5">
          <GoogleSignInButton />
          <div className="my-4 flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            <span className="h-px flex-1 bg-border-warm" />
            <span>ou</span>
            <span className="h-px flex-1 bg-border-warm" />
          </div>
        </div>

        {tab === "login" ? (
          <form action={loginAction} className="space-y-4">
            {loginState.error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {loginState.error}
              </div>
            )}

            <div>
              <label
                htmlFor="modal-login-email"
                className="block text-sm font-medium text-foreground"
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
                className="block text-sm font-medium text-foreground"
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
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
                {registerState.error}
              </div>
            )}

            <div>
              <label
                htmlFor="modal-register-name"
                className="block text-sm font-medium text-foreground"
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
                className="block text-sm font-medium text-foreground"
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
                className="block text-sm font-medium text-foreground"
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
    document.body
  );
}
