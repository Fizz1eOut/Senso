<script setup lang="ts">
  import { ref, onMounted, onBeforeUnmount } from 'vue';
  import type { WordRecord, ReviewResult } from '~/types/word-record.types';
  import AppButton from '~/components/base/AppButton.vue';
  import WordReviewFlashcardHeader from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcardHeader.vue';
  import WordReviewFlashcardWord from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcardWord.vue';
  import WordReviewFlashcardDetails from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcardDetails.vue';
  import WordReviewFlashcardActions from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcardActions.vue';

  const props = defineProps<{ record: WordRecord; disabled?: boolean }>();
  const emit = defineEmits<{ answer: [result: ReviewResult] }>();

  const isFlipped = ref(false);

  const ANSWERS: { value: ReviewResult; label: string; key: string; interval: string }[] = [
    { value: 'again', label: 'Again', key: '1', interval: '1d' },
    { value: 'good', label: 'Good', key: '2', interval: '7d' },
    { value: 'easy', label: 'Easy', key: '3', interval: '14d' },
  ];

  const onKeydown = (event: KeyboardEvent) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.target as HTMLElement).closest('input, textarea, [contenteditable="true"]')) return;

    if (!isFlipped.value) {
      if (event.code === 'Space') {
        event.preventDefault();
        isFlipped.value = true;
      }
      return;
    }

    const answer = ANSWERS.find((a) => a.key === event.key);
    if (answer && !props.disabled) emit('answer', answer.value);
  };

  onMounted(() => window.addEventListener('keydown', onKeydown));
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div class="flashcard">
    <div class="flashcard__card">
      <word-review-flashcard-header
        :label="isFlipped ? 'Answer' : 'Flashcard'"
        :level="record.entry.level"
      />

      <div class="flashcard__body" :class="{ 'flashcard__body--front': !isFlipped }">
        <word-review-flashcard-word :entry="record.entry" :centered="!isFlipped" />

        <p v-if="!isFlipped" class="flashcard__hint">Recall the translation</p>
        <word-review-flashcard-details v-else :entry="record.entry" />
      </div>
    </div>

    <app-button
      v-if="!isFlipped" type="button" primary
      @click="isFlipped = true">
      Show answer
      <kbd>Space</kbd>
    </app-button>

    <word-review-flashcard-actions
      v-else
      :answers="ANSWERS"
      :disabled="disabled"
      @answer="emit('answer', $event)"
    />
  </div>
</template>

<style scoped>
  .flashcard {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
  }
  .flashcard__card {
    display: flex;
    flex-direction: column;
    min-height: 380px;
    padding: var(--space-xl);
    background: var(--card-bg);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-md);
  }
  .flashcard__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-sm);
  }
  .flashcard__body--front {
    align-items: center;
    gap: var(--space-xl);
    text-align: center;
  }
  .flashcard__hint {
    font-size: var(--fs-sm);
    color: var(--text-secondary);
  }
  kbd {
    margin-left: var(--space-xs);
    padding: 1px 6px;
    font-family: inherit;
    font-size: var(--fs-xs);
    border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
    border-radius: 4px;
  }
</style>
