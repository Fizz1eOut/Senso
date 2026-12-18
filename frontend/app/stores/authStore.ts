import { defineStore } from 'pinia';
import { computed } from 'vue';
import { useSupabaseUser } from '#imports';
import { signIn as apiSignIn, signUp as apiSignUp, signOut as apiSignOut } from '~/api/auth';

type AuthResult = { success: true } | { success: false; error: string };

export const useAuthStore = defineStore('auth', () => {
  const supabaseUser = useSupabaseUser();

  const user = computed(() => supabaseUser.value);

  const userId = computed<string | null>(() => {
    const u = supabaseUser.value as { sub?: string; id?: string } | null;
    return u?.sub ?? u?.id ?? null;
  });

  const isAuthenticated = computed(() => !!supabaseUser.value);

  const userName = computed(() => user.value?.user_metadata?.name ?? '');

  const userInitial = computed(() =>
    (userName.value || user.value?.email || '?').charAt(0).toUpperCase()
  );

  const signIn = async (email: string, password: string): Promise<AuthResult> => {
    const { error } = await apiSignIn(email, password);
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  const signUp = async (email: string, password: string, name: string): Promise<AuthResult> => {
    const { error } = await apiSignUp(email, password, name);
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  const signOut = async (): Promise<AuthResult> => {
    const { error } = await apiSignOut();
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  return { user, userId, userName, userInitial, isAuthenticated, signIn, signUp, signOut };
});
