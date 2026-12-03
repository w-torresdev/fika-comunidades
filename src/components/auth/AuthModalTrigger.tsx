'use client';

import { useState, type ReactNode } from 'react';
import { AuthModal } from '@/components/auth/AuthModal';

type AuthModalTriggerProps = {
  initialTab?: 'login' | 'register';
  className?: string;
  children: ReactNode;
};

/** Client button that opens the AuthModal on the requested tab. */
export function AuthModalTrigger({
  initialTab = 'login',
  className,
  children,
}: AuthModalTriggerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={className}
      >
        {children}
      </button>

      <AuthModal
        isOpen={isOpen}
        initialTab={initialTab}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
}
