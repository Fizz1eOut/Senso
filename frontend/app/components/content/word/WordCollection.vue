<script setup lang="ts">
  import { computed } from 'vue';
  import { useMediaQuery } from '~/composables/useMediaQuery';
  import type { WordRecord } from '~/types/word-record.types';
  import WordDetails from '~/components/content/word/word-details/WordDetails.vue';
  import WordMiniCard from '~/components/content/word/WordMiniCard.vue';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppDivider from '~/components/base/AppDivider.vue';
  import AppContainer from '~/components/base/AppContainer.vue';
  import AppSlider from '~/components/base/AppSlider.vue';

  const props = defineProps<{ 
    title: string; 
    records: WordRecord[];
  }>();
  const selected = defineModel<string | null>('selected', { default: null });

  const isMobile = useMediaQuery('(max-width: 991px)');

  const selectedIndex = computed(() => props.records.findIndex((r) => r.word === selected.value));
  const selectedEntry = computed(() => props.records[selectedIndex.value]?.entry ?? null);

  function close() {
    selected.value = null;
  }
</script>

<template>
  <div class="word-collection" :class="{ 'has-selected': selectedEntry }">
    <div class="word-collection__panel">
      <app-container>
        <div class="word-collection__header">
          <app-title>{{ title }}</app-title>
          <slot name="controls" />
          <app-divider />
        </div>

        <div class="word-collection__group">
          <word-mini-card
            v-for="record in records"
            :key="record.word"
            :record="record"
            class="word-collection__item"
            :class="{ 'is-active': record.word === selected }"
            @select="selected = $event"
          />
        </div>

        <slot name="footer" />
      </app-container>
    </div>

    <div class="word-collection__stage">
      <transition name="sheet">
        <div v-if="selectedEntry" class="word-collection__sheet">
          <app-slider
            v-if="isMobile"
            :items="records"
            :item-key="(record) => record.word"
            :start-index="selectedIndex"
            :options="{ padding: { left: 24, right: 24 }, gap: 12 }"
            @change="(_, record) => (selected = record.word)"
          >
            <template #default="{ item }">
              <word-details :entry="item.entry" @close="close" />
            </template>
          </app-slider>

          <word-details v-else :entry="selectedEntry" @close="close" />
        </div>
      </transition>
    </div>
  </div>
</template>

<style scoped>
  .word-collection__header {
    margin-bottom: var(--space-lg);
  }
  .word-collection__group {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
    gap: 10px;
    align-items: start;
  }
  .word-collection__stage {
    flex: 1 1 0;
    min-width: 0;
    border-left: 1px solid var(--border);
  }
  :deep(.underlay) {
    transition: border var(--transition-fast);
  }
  .word-collection__item.is-active :deep(.underlay) {
    border: 1px solid var(--border-focus);
  }
  .sheet-enter-active,
  .sheet-leave-active {
    transition: transform 0.3s ease;
  }
  .sheet-enter-from,
  .sheet-leave-to {
    transform: translateY(100%);
  }

  @media (min-width: 992px) {
    .word-collection.has-selected {
      display: flex;
      align-items: flex-start;
    }
    .has-selected .word-collection__panel {
      flex: 0 0 350px;
    }
    .has-selected .word-collection__item {
      max-width: 100%;
    }
  }

  @media (max-width: 991px) {
    .word-collection__sheet {
      position: fixed;
      inset: 0;
      z-index: 100;
      background-color: var(--overlay, rgb(0 0 0 / 0.6));
      overflow: hidden;
      padding-top: 20px;
      padding-bottom: env(safe-area-inset-bottom);
    }
    .word-collection__sheet :deep(.app-slider__slide) {
      background-color: var(--bg-base);
      border-radius: 16px;
    }
  }
</style>
