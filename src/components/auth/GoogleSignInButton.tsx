"use client";

import { loginWithGoogle } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";

export function GoogleSignInButton({
  label = "Continuar com Google",
}: {
  label?: string;
}) {
  return (
    <form action={loginWithGoogle}>
      <Button type="submit" variant="outline" size="lg" className="w-full">
        {/* eslint-disable-next-line @next/next/no-img-element -- ícone estático com as cores oficiais do Google */}
        <img
          src="/google-g.svg"
          alt=""
          aria-hidden="true"
          className="h-4 w-4"
        />
        <span>{label}</span>
      </Button>
    </form>
  );
}
