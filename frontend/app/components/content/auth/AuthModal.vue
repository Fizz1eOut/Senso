<script setup lang="ts">
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';
  import AuthUser from '~/components/content/auth/AuthUser.vue';
  import { useAuthStore } from '~/stores/authStore';
  import { useAuthModal } from '~/composables/useAuthModal';

  withDefaults(
    defineProps<{ size?: 'small' | 'full' }>(),
    { size: 'small' },
  );

  const authStore = useAuthStore();
  const { open } = useAuthModal();
</script>

<template>
  <auth-user v-if="authStore.isAuthenticated" :size="size" />
  <div v-else class="auth-modal">
    <app-button class="auth-modal__button" @click="open()">
      <app-icon name="user" color="var(--text-secondary)" size="var(--fs-xl)" />
      <span v-if="size === 'full'" class="auth-modal__label">Sign In</span>
    </app-button>
  </div>
</template>

<style scoped>
  .auth-modal__button {
    padding: 6px 10px;
    border-radius: var(--radius-lg);
    display: flex;
    align-items: center;
    gap: 10px;
    transition: background-color var(--transition-base);
  }
  .auth-modal__button:hover {
    background-color: var(--bg-surface-3);
  }
  .auth-modal__label {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }
</style>
