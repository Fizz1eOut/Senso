<script setup lang="ts">
  import { computed } from 'vue';
  import { useWordActions } from '~/composables/useWordActions';
  import { normalizeWord } from '~/utils/normalize-word';
  import type { WordRecord } from '~/types/word-record.types';
  import WordFrequency from '~/components/content/word/WordFrequency.vue';
  import AppLevelBadge from '~/components/base/AppLevelBadge.vue';
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';
  import AppUnderlay from '~/components/base/AppUnderlay.vue';
  import AppContainer from '~/components/base/AppContainer.vue';

  interface WordReviewCard {
    record: WordRecord;
  }
  const props = defineProps<WordReviewCard>();

  const emit = defineEmits<{
    (e: 'practice'): void;
  }>();

  const key = computed(() => normalizeWord(props.record.word));
  const { setStatus } = useWordActions(key);
</script>

<template>
  <div class="review-card">
    <app-underlay size="lg">
      <app-container>
        <div class="review-card__body">
          <div class="review-card__content">
            <div class="review-card__group">
              <div class="review-card__word">{{ record.word }}</div>
              <app-level-badge :level="record.entry.level" />
              <word-frequency :frequency="record.entry.frequency" />
            </div>

            <div class="review-card____translation">{{ record.entry.shortTranslation }}</div>
          </div>

          <div class="review-card__actions">
            <app-button primary @click="emit('practice')">
              <app-icon
                name="play"
                size="var(--fs-sm)"
                color="var(--on-primary)"
              />
              <span class="practice">Practice</span>
            </app-button>
            <app-button secondary @click="setStatus('learning')">
              <app-icon
                name="back-curved"
                size="var(--fs-sm)"
                color="--text-primary"
              />
              <span class="learning">Back to learning</span>
            </app-button>
          </div>
        </div>
      </app-container>
    </app-underlay>
  </div>
</template>

<style scoped>
  :deep(.button) {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 6px;
    width: auto;
    padding: 0 10px;
    font-size: var(--fs-xs);
    height: 36px;
  }
  .review-card {
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    transition: border var(--transition-base), transform var(--transition-base);
  }
  .review-card:hover {
    transform: scale(1.01);
    border: 1px solid var(--border-focus);
  }
  .review-card:not(:last-child) {
    margin-bottom: var(--space-xs);
  }
  .review-card__body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .review-card__group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .review-card__word {
    font-size: var(--fs-md);
    font-weight: var(--fw-semibold);
    color: var(--text-primary);
  }
  .review-card____translation {
    font-size: var(--fs-sm);
    font-weight: var(--fw-medium);
    color: var(--text-secondary);
  }
  .review-card__actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  
  @media (max-width: 768px) {
    .learning {
      display: none;
    }
  }
  @media (max-width: 480px) {
    .practice {
      display: none;
    }
    :deep(.button) {
      padding: 0 6px;
      height: 36px;
    }
    .review-card__group {
      flex-wrap: wrap;
    }
  }
</style>
