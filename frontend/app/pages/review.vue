<script setup lang="ts">
  import { onMounted, ref, computed } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useWordsStore } from '~/stores/wordsStore';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppDivider from '~/components/base/AppDivider.vue';
  import AppContainer from '~/components/base/AppContainer.vue';
  import WordReviewCard from '~/components/content/word/word-review/WordReviewCard.vue';
  import WordReviewSession from '~/components/content/word/word-review/WordReviewSession.vue';

  const wordsStore = useWordsStore();
  const { learned } = storeToRefs(wordsStore);

  const sessionWords = ref<string[] | null>(null);
  const dueCount = computed(() => wordsStore.getDue().length);

  const startDue = () => {
    sessionWords.value = wordsStore.getDue().map((r) => r.word);
  };
  const startFrom = (index: number) => {
    sessionWords.value = learned.value.slice(index).map((r) => r.word);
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
      
        <button type="button" :disabled="dueCount === 0" @click="startDue">
          Start review ({{ dueCount }})
        </button>

        <word-review-session 
          v-if="sessionWords"
          :words="sessionWords"
          @finish="sessionWords = null"
        />
        
        <word-review-card
          v-for="(record, index) in learned"
          :key="record.word"
          :record="record"
          @practice="startFrom(index)"
        />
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
</style>
