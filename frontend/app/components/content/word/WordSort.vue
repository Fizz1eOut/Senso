<script setup lang="ts">
  import { SORT_OPTIONS, type SortValue } from '~/constants/sort';

  const model = defineModel<SortValue>({ default: 'added-desc' });
</script>

<template>
  <label class="word-sort">
    <span class="word-sort__label">Sort</span>
    <select v-model="model" class="word-sort__select">
      <option v-for="option in SORT_OPTIONS" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>

<style scoped>
  .word-sort {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: var(--fs-xs);
    color: var(--text-secondary);
  }
  .word-sort__select {
    padding: 4px 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: transparent;
    color: var(--text-primary, inherit);
    font: inherit;
    cursor: pointer;
  }
</style>
