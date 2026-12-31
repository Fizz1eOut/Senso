<script setup lang="ts">
  import { useSpeak } from '~/composables/useSpeak';
  import type { WordRecord } from '~/types/word-record.types';
  import AppButton from '~/components/base/AppButton.vue';
  import AppIcon from '~/components/base/AppIcon.vue';

  interface FlashcardWord {
    entry: WordRecord['entry']; 
    centered?: boolean 
  }
  defineProps<FlashcardWord>();

  const { play, isPlaying } = useSpeak();
</script>

<template>
  <div class="word" :class="{ 'word--centered': centered }">
    <h2 class="word__text">{{ entry.word }}</h2>
    <app-button
      type="button"
      class="btn"
      :disabled="isPlaying"
      :aria-label="`Listen to the word ${entry.word}`"
      @click="play(entry.word, entry.audioUrl)"
    >
      <app-icon 
        name="speaker" 
        size="var(--space-lg)" 
        color="var(--text-secondary)" 
      />
    </app-button>
  </div>
</template>

<style scoped>
  .word {
    display: flex;
    align-items: center;
    gap: var(--space-md);
  }
  .word--centered {
    flex-direction: column;
  }
  .word__text {
    font-family: var(--ff-display);
    font-size: var(--fs-3xl);
    font-weight: var(--fw-bold);
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }
  .word--centered .word__text {
    font-size: var(--fs-4xl);
  }
  .btn {
    width: auto;
  }
</style>
