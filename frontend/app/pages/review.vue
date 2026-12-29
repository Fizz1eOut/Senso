<script setup lang="ts">
  import { onMounted } from 'vue';
  import { storeToRefs } from 'pinia';
  import { useWordsStore } from '~/stores/wordsStore';
  import AppTitle from '~/components/base/AppTitle.vue';
  import AppDivider from '~/components/base/AppDivider.vue';
  import AppContainer from '~/components/base/AppContainer.vue';
  import WordReviewCard from '~/components/content/word/word-review/WordReviewCard.vue';

  const wordsStore = useWordsStore();
  const { learned } = storeToRefs(wordsStore);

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
      
        <word-review-card
          v-for="record in learned"
          :key="record.word"
          :record="record"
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
