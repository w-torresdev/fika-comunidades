"use client";

import { useEffect, useState } from "react";
import { Settings, X } from "lucide-react";
import { SettingsForm } from "@/app/(app)/configuracoes/settings-form";
import { Button } from "@/components/ui/Button";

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
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(true)}
      >
        <Settings className="h-4 w-4" aria-hidden="true" />
        Editar perfil
      </Button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-foreground/25 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-profile-title"
            className="h-full w-full max-w-md overflow-y-auto border-l border-border-warm bg-surface p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border-warm pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                  Ex-Libris
                </p>
                <h2
                  id="drawer-profile-title"
                  className="font-serif text-2xl font-normal text-foreground"
                >
                  Configurações do perfil
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar"
                className="rounded-lg p-2 text-ink-faint transition hover:bg-surface-subtle hover:text-foreground"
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
