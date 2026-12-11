<script setup lang="ts">
  import AppButton from '~/components/base/AppButton.vue';

  defineProps<{
    text: string;
    action: string;
  }>();

  const emit = defineEmits<{
    click: [];
  }>();
</script>

<template>
  <div class="auth-switch">
    {{ text }}
    <app-button type="button" class="auth-switch__btn" @click="emit('click')">
      {{ action }}
    </app-button>
  </div>
</template>

<style scoped>
  .auth-switch {
    margin-top: var(--space-lg);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }
  .auth-switch__btn {
    width: auto;
    font-family: var(--ff-base);
    font-size: var(--fs-sm);
    font-weight: var(--fw-normal);
    color: var(--primary);
    transition: text-decoration color var(--transition-slow), color var(--transition-slow);
  }
  .auth-switch__btn:hover {
    text-decoration: underline;
    color: var(--primary-hover);
  }
</style>
