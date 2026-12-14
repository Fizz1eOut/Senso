<script setup lang="ts">
  import { computed, inject, type ComputedRef } from 'vue';
  import { splitByWord } from '~/utils/split-by-word';

  const props = defineProps<{
    text: string
    word?: string
  }>();

  const injected = inject<ComputedRef<string> | null>('highlightWord', null);

  const segments = computed(() =>
    splitByWord(props.text, props.word ?? injected?.value ?? ''),
  );
</script>

<template>
  <span>
    <template v-for="(s, i) in segments" :key="i">
      <mark v-if="s.match" class="highlighted-text__mark">{{ s.text }}</mark>
      <template v-else>{{ s.text }}</template>
    </template>
  </span>
</template>

<style scoped>
  .highlighted-text__mark {
    padding: 0 2px;
    border-radius: var(--radius-sm);
    background: rgba(255, 107, 87, 0.15);
    color: var(--primary);
  }
</style>
