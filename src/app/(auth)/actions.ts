'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import * as argon2 from 'argon2';
import { z } from 'zod';
import { AuthError } from 'next-auth';
import { db } from '@/lib/db';
import { signIn, signOut } from '@/lib/auth';
import { getCurrentUser } from '@/lib/session';

export type AuthActionState = {
  error?: string;
  success?: string;
};

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(80),
  email: z.string().trim().email('Email inválido').toLowerCase(),
  password: z.string().min(8, 'Senha deve ter pelo menos 8 caracteres').max(128),
});

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username deve ter pelo menos 3 caracteres')
  .max(24, 'Username deve ter no máximo 24 caracteres')
  .regex(/^[a-z0-9_]+$/, 'Use apenas letras minúsculas, números e _');

export async function loginWithCredentials(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Preencha email e senha.' };
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo: '/onboarding',
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Email ou senha inválidos.' };
    }
    throw error;
  }

  return {};
}

export async function registerUser(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' };
  }

  const existing = await db.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });

  if (existing) {
    return { error: 'Já existe uma conta com este email.' };
  }

  const passwordHash = await argon2.hash(parsed.data.password, {
    type: argon2.argon2id,
  });

  await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    },
  });

  await signIn('credentials', {
    email: parsed.data.email,
    password: parsed.data.password,
    redirectTo: '/onboarding',
  });

  return {};
}

export async function completeOnboarding(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/entrar');
  }

  const parsed = usernameSchema.safeParse(formData.get('username'));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Username inválido.' };
  }

  const username = parsed.data;
  const taken = await db.user.findUnique({
    where: { username },
    select: { id: true },
  });

  if (taken && taken.id !== user.id) {
    return { error: 'Este @username já está em uso.' };
  }

  await db.user.update({
    where: { id: user.id },
    data: { username },
  });

  revalidatePath(`/u/${username}`);
  redirect(`/u/${username}`);
}

export async function updateProfileSettings(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/entrar');
  }

  const name = String(formData.get('name') ?? '').trim();
  const bio = String(formData.get('bio') ?? '').trim();
  const image = String(formData.get('image') ?? '').trim();
  const isPublicShelf = formData.get('isPublicShelf') === 'on';

  if (name.length < 2 || name.length > 80) {
    return { error: 'Nome deve ter entre 2 e 80 caracteres.' };
  }

  if (bio.length > 280) {
    return { error: 'Bio deve ter no máximo 280 caracteres.' };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      name,
      bio: bio || null,
      image: image || null,
      isPublicShelf,
    },
  });

  if (user.username) {
    revalidatePath(`/u/${user.username}`);
  }
  revalidatePath('/configuracoes');

  return { success: 'Configurações salvas com sucesso.' };
}

export async function logoutAction() {
  await signOut({ redirectTo: '/' });
}
