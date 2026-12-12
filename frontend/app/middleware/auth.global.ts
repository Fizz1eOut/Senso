import { defineNuxtRouteMiddleware, navigateTo } from '#imports';
import { useAuthStore } from '~/stores/authStore';
import { useAuthModal } from '~/composables/useAuthModal';

const PUBLIC_PATHS = ['/'];

export default defineNuxtRouteMiddleware((to) => {
  if (PUBLIC_PATHS.includes(to.path)) return;

  const auth = useAuthStore();
  if (auth.isAuthenticated) return;

  if (import.meta.client) {
    useAuthModal().open('signin');
  }

  return navigateTo('/');
});
