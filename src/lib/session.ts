import { cache } from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';

export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  return db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      bio: true,
      image: true,
      isVerified: true,
      isPublicShelf: true,
      createdAt: true,
    },
  });
});

export async function requireAuth(options?: { requireUsername?: boolean }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/entrar');
  }

  if (options?.requireUsername !== false && !user.username) {
    redirect('/onboarding');
  }

  return user;
}
