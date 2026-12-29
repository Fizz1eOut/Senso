<script setup lang="ts">
  import { ref, onMounted, computed } from 'vue';
  import { useWordsStore } from '~/stores/wordsStore';
  import WordCollection from '~/components/content/word/WordCollection.vue';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppButton from '~/components/base/AppButton.vue';

  const PAGE_SIZE = 20;
  const visibleCount = ref(PAGE_SIZE);
  const store = useWordsStore();
  const selectedKey = ref<string | null>(null);

  const visible = computed(() => store.history.slice(0, visibleCount.value));

  onMounted(async () => {
    await store.load();
    await store.syncFromServer();
  });
</script>

<template>
  <word-collection
    v-if="store.history.length"
    v-model:selected="selectedKey"
    title="History"
    :records="visible"
  >
    <template #footer>
      <div class="history-button">
        <app-button
          v-if="visibleCount < store.history.length"
          type="button"
          secondary
          class="btn"
          @click="visibleCount += PAGE_SIZE"
        >
          Show more
        </app-button>
      </div>
    </template>
  </word-collection>

  <div v-else class="history-empty">
    <app-title>No history yet</app-title>
    <p>Words you search for will appear here.</p>
  </div>
</template>

<style scoped>
  .history-empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 10px;
    height: 100dvh;
    color: var(--text-secondary);
  }
  .history-button {
    margin-top: var(--space-md);
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 10px;
  }
  .btn {
    width: 140px;
  }
</style>
