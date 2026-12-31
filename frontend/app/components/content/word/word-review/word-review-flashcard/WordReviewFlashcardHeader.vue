<script setup lang="ts">
  import type { WordRecord } from '~/types/word-record.types';
  import AppLevelBadge from '~/components/base/AppLevelBadge.vue';

  interface flashcardHeader {
    label: string; 
    level: WordRecord['entry']['level']
  }
  defineProps<flashcardHeader>();
</script>

<template>
  <div class="header">
    <span class="header__label">{{ label }}</span>
    <app-level-badge :level="level" />
  </div>
</template>

<style scoped>
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .header__label {
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
    text-transform: uppercase;
    color: var(--text-secondary);
  }
</style>
