<script setup lang="ts">
  import { ref, computed, watch, onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useWordsStore } from '~/stores/wordsStore';
  import { normalizeLevel, type Level } from '~/constants/levels';
  import type { SortValue } from '~/constants/sort';
  import WordCollection from '~/components/content/word/WordCollection.vue';
  import WordLevelFilter from '~/components/content/word/WordLevelFilter.vue';
  import WordSort from '~/components/content/word/WordSort.vue';
  import AppTitle from '~/components/base/AppTitle.vue';

  type FavoriteRecord = (typeof favorites.value)[number];

  const wordsStore = useWordsStore();
  const { favorites } = storeToRefs(wordsStore);

  const activeLevel = ref<Level | null>(null);
  const selectedKey = ref<string | null>(null);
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
      default:
        return list.sort((a, b) => addedTime(b) - addedTime(a));
    }
  });

  const levels = computed(() => favorites.value.map((item) => item.entry.level));

  const filteredFavorites = computed(() =>
    activeLevel.value
      ? sortedFavorites.value.filter((item) => normalizeLevel(item.entry.level) === activeLevel.value)
      : sortedFavorites.value,
  );

  watch(activeLevel, () => {
    selectedKey.value = null;
  });

  onMounted(() => {
    wordsStore.load();
  });
</script>

<template>
  <div class="favorite-words">
    <word-collection
      v-if="favorites.length > 0"
      v-model:selected="selectedKey"
      title="Saved words"
      :records="filteredFavorites"
    >
      <template #controls>
        <div class="favorite-words__controls">
          <word-level-filter v-model="activeLevel" :levels="levels" />
          <word-sort v-model="sort" />
        </div>
      </template>
    </word-collection>

    <div v-else class="favorite-words__empty">
      <app-title>No favorites yet</app-title>
      <p>Tap the star on any word to save it here.</p>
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
</style>
