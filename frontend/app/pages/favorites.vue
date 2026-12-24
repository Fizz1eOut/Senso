<script setup lang="ts">
  import { ref, computed, watch, onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useWordsStore } from '~/stores/wordsStore';
  import { useMediaQuery } from '~/composables/useMediaQuery';
  import { normalizeLevel, type Level } from '~/constants/levels';
  import type { SortValue } from '~/constants/sort';
  import WordLevelFilter from '~/components/content/word/WordLevelFilter.vue';
  import WordDetails from '~/components/content/word/word-details/WordDetails.vue';
  import WordMiniCard from '~/components/content/word/WordMiniCard.vue';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppDivider from '~/components/base/AppDivider.vue';
  import AppContainer from '~/components/base/AppContainer.vue';
  import AppSlider from '~/components/base/AppSlider.vue';
  import WordSort from '~/components/content/word/WordSort.vue';

  type FavoriteRecord = (typeof favorites.value)[number];

  const wordsStore = useWordsStore();
  const { favorites } = storeToRefs(wordsStore);

  const activeLevel = ref<Level | null>(null);
  const selectedKey = ref<string | null>(null);
  const isMobile = useMediaQuery('(max-width: 991px)');
  const sort = ref<SortValue>('added-desc');

  const order = computed(() => new Map(favorites.value.map((r, i) => [r.word, i])));
  const addedTime = (record: FavoriteRecord) => -(order.value.get(record.word) ?? 0);
  
  const sortedFavorites = computed(() => {
    const list = [...favorites.value];

    switch (sort.value) {
      case 'added-asc':
        return list.sort((a, b) => addedTime(a) - addedTime(b));
      case 'frequency-desc':
        return list.sort(
          (a, b) => (b.entry.frequency ?? 0) - (a.entry.frequency ?? 0) || addedTime(b) - addedTime(a),
        );
      case 'frequency-asc':
        return list.sort(
          (a, b) => (a.entry.frequency ?? 0) - (b.entry.frequency ?? 0) || addedTime(b) - addedTime(a),
        );
      default: // added-desc
        return list.sort((a, b) => addedTime(b) - addedTime(a));
    }
  });

  const levels = computed(() => favorites.value.map((item) => item.entry.level));

  const filteredFavorites = computed(() =>
    activeLevel.value
      ? sortedFavorites.value.filter((item) => normalizeLevel(item.entry.level) === activeLevel.value)
      : sortedFavorites.value,
  );

  const selectedIndex = computed(() =>
    filteredFavorites.value.findIndex((item) => item.word === selectedKey.value),
  );
  const selectedEntry = computed(
    () => filteredFavorites.value[selectedIndex.value]?.entry ?? null,
  );

  function closeEntry() {
    selectedKey.value = null;
  }

  watch(activeLevel, closeEntry);

  onMounted(() => {
    wordsStore.load();
  });
</script>

<template>
  <div class="favorite-words" :class="{ 'has-selected': selectedEntry }">
    <div v-if="favorites.length > 0" class="favorite-words__panel">
      <app-container>
        <div class="favorite-words__header">
          <app-title>Saved words</app-title>
          <div class="favorite-words__controls">
            <word-level-filter v-model="activeLevel" :levels="levels" />
            <word-sort v-model="sort" />
          </div>
          <app-divider />
        </div>

        <div class="favorite-words__group">
          <word-mini-card
            v-for="record in filteredFavorites"
            :key="record.word"
            :record="record"
            class="favorite-words__item"
            :class="{ 'is-active': record.word === selectedKey }"
            @select="selectedKey = $event"
          />
        </div>
      </app-container>
    </div>

    <div v-else class="favorite-words__empty">
      <app-title>No favorites yet</app-title>
      <p>Tap the star on any word to save it here.</p>
    </div>

    <div class="favorite-words__stage">
      <transition name="sheet">
        <div v-if="selectedEntry" class="favorite-words__sheet">
          <app-slider
            v-if="isMobile"
            :items="filteredFavorites"
            :item-key="(record) => record.word"
            :start-index="selectedIndex"
            :options="{ padding: { left: 24, right: 24 }, gap: 12 }"
            @change="(_, record) => (selectedKey = record.word)"
          >
            <template #default="{ item }">
              <word-details :entry="item.entry" @close="closeEntry" />
            </template>
          </app-slider>

          <word-details v-else :entry="selectedEntry" @close="closeEntry" />
        </div>
      </transition>
    </div>
  </div>
</template>

<style scoped>
  .favorite-words__empty {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    gap: 10px;
    height: 100dvh;
    color: var(--text-secondary);
  }
  .favorite-words__controls {
    margin-top: var(--space-md);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .favorite-words__level--filter {
    margin-top: var(--space-md);
  }
  .has-selected .favorite-words__item {
    max-width: 100%;
  }
  .has-selected .favorite-words__panel {
    flex: 0 0 350px;
  }
  .favorite-words.has-selected {
    display: flex;
    align-items: flex-start;
  }
  :deep(.underlay) {
    transition: border var(--transition-fast);
  }
  .favorite-words__item.is-active :deep(.underlay) {
    border: 1px solid var(--border-focus);
  }
  .favorite-words__group {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 10px;
    align-items: start;
  }
  .favorite-words__header {
    margin-bottom: var(--space-lg); 
  }
  .favorite-words__stage {
    flex: 1 1 0;
    min-width: 0;
    border-left: 1px solid var(--border);
  }

  .sheet-enter-active,
  .sheet-leave-active {
    transition: transform 0.3s ease;
  }
  .sheet-enter-from,
  .sheet-leave-to {
    transform: translateY(100%);
  }

@media (max-width: 991px) {
  .favorite-words__sheet {
    position: fixed;
    inset: 0;
    z-index: 100;
    background-color: var(--overlay, rgb(0 0 0 / 0.6));
    overflow: hidden;
    padding-top: 20px;
    padding-bottom: env(safe-area-inset-bottom);
  }

  .favorite-words__sheet :deep(.app-slider__slide) {
    background-color: var(--bg-base);
    border-radius: 16px;
  }
}
</style>
