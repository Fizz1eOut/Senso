<script setup lang="ts">
  import { SORT_OPTIONS, type SortValue } from '~/constants/sort';
  import AppSelect from '~/components/inputs/AppSelect.vue';

  const model = defineModel<SortValue>({ default: 'added-desc' });

  function onUpdate(value: unknown) {
    model.value = value as SortValue;
  }
</script>

<template>
  <div class="word-sort">
    <app-select
      :model-value="model"
      :options="[...SORT_OPTIONS]"
      value-key="value"
      label-key="label"
      @update:model-value="onUpdate"
    />
  </div>
</template>

<style scoped>
  .word-sort {
    min-width: 170px;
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
  @media (max-width: 480px) {
    .word-sort {
      min-width: 100%;
    }
  }
</style>
