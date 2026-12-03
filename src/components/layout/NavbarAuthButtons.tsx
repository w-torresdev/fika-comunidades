"use client";

import { useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/Button";

export function NavbarAuthButtons() {
  const [modalTab, setModalTab] = useState<"login" | "register" | null>(null);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setModalTab("login")}
      >
        Entrar
      </Button>
      <Button
        type="button"
        variant="ink"
        size="sm"
        onClick={() => setModalTab("register")}
      >
        Criar conta
      </Button>

      <AuthModal
        isOpen={modalTab !== null}
        initialTab={modalTab ?? "login"}
        onClose={() => setModalTab(null)}
      />
    </>
  );
}
