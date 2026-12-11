<script setup lang="ts">
  import { useAuthStore } from '~/stores/authStore';

  withDefaults(defineProps<{ size?: 'small' | 'full' }>(), { size: 'small' });

  const authStore = useAuthStore();
</script>

<template>
  <div class="auth-user">
    <div class="auth-user__avatar">{{ authStore.userInitial }}</div>

    <div v-if="size === 'full'" class="auth-user__info">
      <span class="auth-user__name">{{ authStore.userName }}</span>
      <span class="auth-user__meta">{{ authStore.user?.email }}</span>
    </div>
  </div>
</template>

<style scoped>
  .auth-user {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .auth-user__avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    border-radius: 50%;
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--accent);
    background-color: color-mix(in srgb, var(--accent) 20%, transparent);
  }
  .auth-user__info {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .auth-user__name {
    font-size: var(--fs-sm);
    font-weight: 600;
    color: var(--text-primary);
  }
  .auth-user__meta {
    font-size: var(--fs-xs);
    color: var(--text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
