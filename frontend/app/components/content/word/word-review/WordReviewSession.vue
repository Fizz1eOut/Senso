<script setup lang="ts">
  import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
  import { useWordsStore } from '~/stores/wordsStore';
  import { isDue } from '~/utils/review-schedule';
  import type { ReviewResult } from '~/types/word-record.types';
  import ReviewFlashcard from '~/components/content/word/word-review/word-review-flashcard/WordReviewFlashcard.vue';
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';
  import AppTitle from '~/components/base/AppTitle.vue';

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

  async function onAnswer(result: ReviewResult) {
    const item = current.value;

    if (!item || isSaving.value) return;

    isSaving.value = true;
    hasError.value = false;

    const found = wordsStore.getRecord(item.word);

    if (!item.repeat && found && isDue(found)) {
      const response = await wordsStore.answerReview(item.word, result, 'flashcard');
      if (!response.ok) {
        hasError.value = true;
        isSaving.value = false;
        return;
      }
    }

    queue.value.shift();

    if (result === 'again' && !item.repeat) {
      queue.value.push({ word: item.word, repeat: true });
    }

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

        <div v-else class="session__done">
          <app-title>Session complete!</app-title>
          <p class="session__done-text">
            You reviewed 
            <span>{{ props.words.length }}</span>
            {{ props.words.length === 1 ? 'word' : 'words' }}.
          </p>
          <app-button primary @click="emit('finish')">Done</app-button>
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
    margin-left: auto;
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
  .session__done {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
  }
  .session__done-text {
    font-size: var(--space-md);
    color: var(--text-secondary);
  }
  .session__done-text span {
    color: var(--text-primary);
  }
</style>
