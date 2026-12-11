<script setup lang="ts">
  import { ref, computed  } from 'vue';
  import AppButton from '~/components/base/AppButton.vue';
  import AppModal from '~/components/base/AppModal.vue';
  import AuthSignIn from '~/components/content/auth/AuthSignIn.vue';
  import AuthSignUp from '~/components/content/auth/AuthSignUp.vue';
  import AppIcon from '~/components/base/AppIcon.vue';
  import AuthUser from '~/components/content/auth/AuthUser.vue';
  import { useAuthStore } from '~/stores/authStore';

  type AuthView = 'signin' | 'signup';

  withDefaults(
    defineProps<{
      size?: 'small' | 'full'
    }>(),
    {
      size: 'small',
    }
  );

  const content: Record<AuthView, { title: string; description: string }> = {
    signin: {
      title: 'Welcome back',
      description: 'Sign in to save words and track your progress'
    },
    signup: {
      title: 'Create account',
      description: 'Start building your vocabulary today'
    }
  };

  const authStore = useAuthStore();
  const view = ref<AuthView>('signin');

  const current = computed(() => content[view.value]);

  const isOpen = ref(false);

  const openModal = () => {
    view.value = 'signin';
    isOpen.value = true;
  };
  
  const closeModal = () => {
    isOpen.value = false;
  };
</script>

<template>
  <auth-user v-if="authStore.isAuthenticated" :size="size" />
  <div v-else size="full" class="auth-modal">
    <app-button class="auth-modal__button" @click="openModal">
      <app-icon 
        name="user"
        color="var(--text-secondary)"
        size="var(--fs-xl)"
      />
      <span v-if="size === 'full'" class="auth-modal__label">Sign In</span>
    </app-button>
  </div>

  <app-modal :model-value="isOpen" @close="closeModal">
    <template #title>{{ current.title }}</template>
    <template #description>{{ current.description }}</template>

    <auth-sign-in
      v-if="view === 'signin'"
      @signup="view = 'signup'"
      @success="closeModal"
    />
    <auth-sign-up
      v-else
      @signin="view = 'signin'"
      @success="closeModal"
    />
  </app-modal>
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
