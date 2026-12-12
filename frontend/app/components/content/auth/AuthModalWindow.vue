<script setup lang="ts">
  import { computed } from 'vue';
  import AppModal from '~/components/base/AppModal.vue';
  import AuthSignIn from '~/components/content/auth/AuthSignIn.vue';
  import AuthSignUp from '~/components/content/auth/AuthSignUp.vue';
  import { useAuthModal } from '~/composables/useAuthModal';

  const content = {
    signin: {
      title: 'Welcome back',
      description: 'Sign in to save words and track your progress'
    },
    signup: {
      title: 'Create account',
      description: 'Start building your vocabulary today'
    }
  } as const;

  const { isOpen, view, close } = useAuthModal();
  const current = computed(() => content[view.value]);

  const showSignIn = () => { view.value = 'signin'; };
  const showSignUp = () => { view.value = 'signup'; };
</script>

<template>
  <app-modal :model-value="isOpen" @close="close">
    <template #title>{{ current.title }}</template>
    <template #description>{{ current.description }}</template>

    <auth-sign-in
      v-if="view === 'signin'"
      @signup="showSignUp"
      @success="close"
    />
    <auth-sign-up
      v-else
      @signin="showSignIn"
      @success="close"
    />
  </app-modal>
</template>
