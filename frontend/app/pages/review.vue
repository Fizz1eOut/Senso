<script setup lang="ts">
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useWordsStore } from '~/stores/wordsStore';
  import { isDue } from '~/utils/review-schedule';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppDivider from '~/components/base/AppDivider.vue';
  import AppContainer from '~/components/base/AppContainer.vue';
  import WordReviewCard from '~/components/content/word/word-review/WordReviewCard.vue';
  import WordReviewSession from '~/components/content/word/word-review/WordReviewSession.vue';
  import WordReviewActions from '~/components/content/word/word-review/WordReviewActions.vue';

  const wordsStore = useWordsStore();
  const { learned } = storeToRefs(wordsStore);

  const sessionWords = ref<string[] | null>(null);
  const dueCount = computed(() => wordsStore.getDue().length);

  const startDue = () => {
    sessionWords.value = wordsStore.getDue().map((r) => r.word);
  };
  type Tab = 'due' | 'upcoming' | 'mastered';

  const tabs: { value: Tab; label: string }[] = [
    { value: 'due', label: 'Due today' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'mastered', label: 'Mastered' },
  ];
  const activeTab = ref<Tab>('due');

  const groups = computed(() => {
    const result: Record<Tab, typeof learned.value> = { due: [], upcoming: [], mastered: [] };

    for (const r of learned.value) {
      const tab = isDue(r) ? 'due' : r.review?.box === 5 ? 'mastered' : 'upcoming';
      result[tab].push(r);
    }
    return result;
  });

  const startFrom = (index: number) => {
    sessionWords.value = groups.value[activeTab.value].slice(index).map((r) => r.word);
  };

  onMounted(() => {
    wordsStore.load();
  });
</script>

<template>
  <div v-if="learned.length > 0" class="review">
    <app-container>
      <div class="review__body">
        <div class="review__header">
          <app-title>Review</app-title>
          <app-divider />
        </div>
    
        <word-review-session 
          v-if="sessionWords"
          :words="sessionWords"
          @finish="sessionWords = null"
        />
        
        <word-review-actions
          v-model:active-tab="activeTab"
          :tabs="tabs"
          :groups="groups"
          :due-count="dueCount"
          @start-due="startDue"
        />

        <word-review-card
          v-for="(record, index) in groups[activeTab]"
          :key="record.word"
          :record="record"
          @practice="startFrom(index)"
        />
        <p v-if="!groups[activeTab].length" class="review__no-words">No words here yet.</p>
      </div>
    </app-container>
  </div>

  <div v-else class="review__empty">
    <app-title>No learned words yet</app-title>
    <p>Words you mark as learned will appear here.</p>
  </div>
</template>

<style scoped>
  .review {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .review__no-words {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: var(--space-lg);
  }
  .review__empty {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    gap: 10px;
    height: 100dvh;
  }
</style>
