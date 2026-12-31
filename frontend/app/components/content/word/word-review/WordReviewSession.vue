<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
  import { useWordsStore } from '~/stores/wordsStore';
  import type { ReviewResult } from '~/types/word-record.types';
  import ReviewFlashcard from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcard.vue';
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';

  interface WordReviewSession {
    words: string[]
  }
  const props = defineProps<WordReviewSession>();

  const emit = defineEmits<{ finish: [] }>();

  const wordsStore = useWordsStore();

  const queue = ref(props.words.map((word) => ({ word, repeat: false })));
  const step = ref(0);
  const isSaving = ref(false);
  const hasError = ref(false);

  const current = computed(() => queue.value[0]);
  const record = computed(() =>
    current.value ? wordsStore.getRecord(current.value.word) : undefined,
  );

  const isDue = (word: string) => {
    const nextReviewAt = wordsStore.getRecord(word)?.review?.nextReviewAt;
    return nextReviewAt != null && nextReviewAt <= Date.now();
  };

  async function onAnswer(result: ReviewResult) {
    const item = current.value;
    if (!item || isSaving.value) return;

    isSaving.value = true;
    hasError.value = false;

    if (!item.repeat && isDue(item.word)) {
      const response = await wordsStore.answerReview(item.word, result, 'flashcard');
      if (!response.ok) {
        hasError.value = true;
        isSaving.value = false;
        return;
      }
    }

    queue.value.shift();
    if (result === 'again') queue.value.push({ word: item.word, repeat: true });
    step.value++;
    isSaving.value = false;
  }

  let previousOverflow = '';

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') emit('finish');
  };

  onMounted(() => {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeydown);
  });

  onBeforeUnmount(() => {
    document.body.style.overflow = previousOverflow;
    window.removeEventListener('keydown', onKeydown);
  });
</script>

<template>
  <Teleport to="body">
    <div
      class="session" 
      role="dialog" 
      aria-modal="true"
      aria-label="Review session"
    >
      <div class="session__header">
        <div v-if="record" class="session__queue">Left: {{ queue.length }}</div>
        <app-button
          type="button" 
          class="session__close" 
          @click="emit('finish')">
          <app-icon
            name="cross"
            size="var(--fs-lg)"
            color="var(--text-secondary)"
          />
        </app-button>
      </div>

      <div class="session__content">
        <div v-if="record" class="session__flashcard">
          <review-flashcard
            :key="step"
            :record="record"
            :disabled="isSaving"
            @answer="onAnswer"
          />
          <p v-if="hasError" class="session__error">
            Failed to save the response; please try again.
          </p>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  .session {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--space-md);
    overflow-y: auto;
    color: var(--text-primary);
    background: var(--bg-base);
  }
  .session__header {
    max-width: 600px;
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: var(--text-secondary);
  }
  .session__queue {
    font-size: var(--fs-lg);
  }
  .session__close {
    width: auto;
  }
  .session__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    width: 100%;
    margin: auto 0;
  }
  .session__flashcard {
    width: 100%;
  }
  .session__error {
    color: var(--danger);
  }
</style>
