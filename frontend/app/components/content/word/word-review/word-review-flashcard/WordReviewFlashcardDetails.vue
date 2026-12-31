<script setup lang="ts">
  import type { WordRecord } from '~/types/word-record.types';

  interface flashcardDetails {
    entry: WordRecord['entry']
  }
  defineProps<flashcardDetails>();
</script>

<template>
  <div class="details">
    <p v-if="entry.transcription" class="details__transcription">{{ entry.transcription }}</p>
    <p class="details__translation">{{ entry.shortTranslation }}</p>

    <div v-if="entry.meanings[0]" class="details__example">
      <p>{{ entry.meanings[0].exampleEn }}</p>
      <p class="details__example-ru">{{ entry.meanings[0].exampleRu }}</p>
    </div>
  </div>
</template>

<style scoped>
  .details {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }
  .details__transcription {
    font-family: var(--ff-phonetic);
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }
  .details__translation {
    font-size: var(--fs-xl);
    color: var(--text-primary);
  }
  .details__example {
    margin-top: var(--space-sm);
    padding-top: var(--space-md);
    border-top: 1px solid var(--border);
    color: var(--text-primary);
  }
  .details__example-ru {
    margin-top: var(--space-xs);
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }
</style>
