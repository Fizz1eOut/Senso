import { useState } from '#imports';

type AuthView = 'signin' | 'signup';

export function useAuthModal() {
  const isOpen = useState('auth-modal-open', () => false);
  const view = useState<AuthView>('auth-modal-view', () => 'signin');

  const open = (v: AuthView = 'signin') => {
    view.value = v;
    isOpen.value = true;
  };
  const close = () => {
    isOpen.value = false;
  };

  return { isOpen, view, open, close };
}
