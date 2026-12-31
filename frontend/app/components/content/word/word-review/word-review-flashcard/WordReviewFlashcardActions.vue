<script setup lang="ts">
  import type { ReviewResult } from '~/types/word-record.types';

  interface FleshcardActions {
    answers: { 
      value: ReviewResult; 
      label: string; 
      key: string; 
      interval: string 
    }[];
    disabled?: boolean;
  }
  defineProps<FleshcardActions>();
  const emit = defineEmits<{ 
    answer: [result: ReviewResult] 
  }>();
</script>

<template>
  <div class="actions">
    <button
      v-for="a in answers"
      :key="a.value"
      type="button"
      class="actions__button"
      :class="`actions__button--${a.value}`"
      :disabled="disabled"
      @click="emit('answer', a.value)"
    >
      <span>{{ a.label }} <kbd>{{ a.key }}</kbd></span>
      <small>{{ a.interval }}</small>
    </button>
  </div>
</template>

<style scoped>
  .actions {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-sm);
  }
  .actions__button {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--space-sm);
    font-size: var(--fs-md);
    font-weight: var(--fw-semibold);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: filter var(--transition-fast);
  }
  .actions__button:hover:not(:disabled) {
    filter: brightness(1.1);
  }
  .actions__button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .actions__button small {
    font-size: var(--fs-xs);
    font-weight: var(--fw-normal);
  }
  .actions__button--again {
    color: var(--danger);
    background: var(--danger-subtle);
    border-color: color-mix(in srgb, var(--danger) 45%, transparent);
  }
  .actions__button--good {
    color: var(--on-primary);
    background: var(--primary);
  }
  .actions__button--easy {
    color: var(--success);
    background: var(--success-subtle);
    border-color: color-mix(in srgb, var(--success) 45%, transparent);
  }
  kbd {
    margin-left: var(--space-xs);
    padding: 1px 6px;
    font-family: inherit;
    font-size: var(--fs-xs);
    border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
    border-radius: 4px;
  }
</style>
