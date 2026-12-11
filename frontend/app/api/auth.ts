import { useSupabaseClient } from '#imports';

export const signIn = (email: string, password: string) =>
  useSupabaseClient().auth.signInWithPassword({ email, password });

export const signUp = (email: string, password: string, name: string) =>
  useSupabaseClient().auth.signUp({
    email,
    password,
    options: { data: { name } }
  });

export const signOut = () => useSupabaseClient().auth.signOut();
