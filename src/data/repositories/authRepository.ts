import { supabase } from '@/data/client';
import { toAppError } from '@/lib/errors';
import { UnauthorizedError } from '@/lib/errors/appError';

export async function signUpWithEmailAndPassword(email: string, password: string): Promise<void> {
  const result = await supabase.auth.signUp({ email, password });
  if (result.error) throw toAppError(result.error);
}

export async function signInWithEmailAndPassword(email: string, password: string): Promise<void> {
  const result = await supabase.auth.signInWithPassword({ email, password });
  if (result.error) {
    throw new UnauthorizedError('Email ou mot de passe incorrect', { cause: result.error });
  }
}

export async function signOut(): Promise<void> {
  const result = await supabase.auth.signOut();
  if (result.error) throw toAppError(result.error);
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export function onAuthStateChange(callback: (userId: string | null) => void) {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user.id ?? null);
  });
  return () => data.subscription.unsubscribe();
}
