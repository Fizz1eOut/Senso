import { useAuthStore } from '~/stores/authStore';
import { useAuthModal } from '~/composables/useAuthModal';
import type { SaveResult } from '~/types/word-record.types';

export function useRequireAuth() {
  const auth = useAuthStore();
  const authModal = useAuthModal();

  async function run(action: () => Promise<SaveResult>): Promise<SaveResult> {
    if (!auth.isAuthenticated) {
      authModal.open('signin');
      return { ok: false, reason: 'unauthorized' };
    }

    const res = await action();
    if (!res.ok && res.reason === 'error') {
      console.error('Failed to save the word');
    }
    return res;
  }

  return { run };
}
