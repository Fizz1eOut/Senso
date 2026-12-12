<script setup lang="ts">
  import { watch } from 'vue';
  import { NuxtLayout, NuxtPage } from '#components';
  import { useRoute, navigateTo } from '#imports';
  import { useAuthStore } from '~/stores/authStore';

  const auth = useAuthStore();
  const route = useRoute();

  watch(() => auth.isAuthenticated, (isAuth) => {
    if (!isAuth && route.path !== '/') navigateTo('/');
  });
</script>

<template>
  <nuxt-layout>
    <nuxt-page />
  </nuxt-layout>
</template>
