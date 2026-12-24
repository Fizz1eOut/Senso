<script setup lang="ts">
  import { computed, watch } from 'vue';
  import { LEVELS, normalizeLevel, type Level } from '~/constants/levels';
  import AppButton from '~/components/base/AppButton.vue';

  interface LevelFilterProps {
    levels: (string | null | undefined)[]
  }
  const props = defineProps<LevelFilterProps>();

  const model = defineModel<Level | null>({default: null});

  const counts = computed(() => {
    const map = new Map<Level, number>();
    for (const raw of props.levels) {
      const level = normalizeLevel(raw);
      if (level) map.set(level, (map.get(level) ?? 0) + 1);
    }
    return map;
  });

  const options = computed(() => {
    return LEVELS.filter((level => counts.value.has(level)));
  });

  const total = computed(() => props.levels.length);

  watch(options, (value) => {
    if (model.value && !value.includes(model.value)) model.value = null;
  });
</script>

<template>
  <div v-if="options.length > 1" class="level-filter">
    <app-button
      type="button"
      class="level-filter__item"
      :class="{ 'is-active': model === null }"
      :aria-pressed="model === null"
      @click="model = null"
    >
      All
      <span class="level-filter__count">{{ total }}</span>
    </app-button>

    <app-button
      v-for="level in options"
      :key="level"
      type="button"
      class="level-filter__item"
      :class="{ 'is-active': model === level }"
      :aria-pressed="model === level"
      :style="{ '--level-color': `var(--level-${level})` }"
      @click="model = level"
    >
      {{ level.toUpperCase() }}
      <span class="level-filter__count">{{ counts.get(level) }}</span>
    </app-button>
  </div>
</template>

<style scoped>
  .level-filter {
   display: flex;
   align-items: center;
   gap: 10px;
   flex-wrap: wrap;
  }
  .level-filter__item {
    width: auto;
    --level-color: var(--text-secondary, currentColor);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 10px;
    border: 1px solid color-mix(in srgb, var(--level-color) 35%, transparent);
    border-radius: 999px;
    background: color-mix(in srgb, var(--level-color) 8%, transparent);
    color: var(--level-color);
    font-size: var(--fs-sm);
    font-weight: var(--fw-semibold);
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease;
  }
  .level-filter__item.is-active {
    background: color-mix(in srgb, var(--level-color) 22%, transparent);
    border-color: var(--level-color);
  }
  .level-filter__count {
    opacity: 0.7;
    font-weight: var(--fw-regular, 400);
  }
</style>
