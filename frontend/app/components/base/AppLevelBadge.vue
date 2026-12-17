<script setup lang="ts">
  import { computed } from 'vue';
  import { normalizeLevel } from '~/constants/levels';

  interface LevelBadgeProps {
    level: string | null | undefined
  }
  const props = defineProps<LevelBadgeProps>();

  const normalized = computed(() => normalizeLevel(props.level));
</script>

<template>
  <span
    v-if="normalized"
    class="level-badge"
    :style="{ '--level-color': `var(--level-${normalized})` }"
  >
    {{ normalized.toUpperCase() }}
  </span>
</template>

<style scoped>
  .level-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border: 1px solid color-mix(in srgb, var(--level-color) 35%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--level-color) 15%, transparent);
    color: var(--level-color);
    font-size: var(--fs-xs);
    font-weight: var(--fw-semibold);
  }
</style>
