import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { useWordsStore } from '~/stores/wordsStore';
import { useRequireAuth } from '~/composables/useRequireAuth';
import type { WordStatus } from '~/types/word-record.types';

export function useWordActions(word: MaybeRefOrGetter<string>) {
  const words = useWordsStore();
  const { run } = useRequireAuth();

  const status = computed(() => words.getRecord(toValue(word))?.status ?? null);
  const isFavorite = computed(() => status.value === 'learning');
  const isLearned = computed(() => status.value === 'learned');

  const toggleFavorite = () => run(() => words.toggleFavorite(toValue(word)));
  const setStatus = (next: WordStatus) => run(() => words.setStatus(toValue(word), next));

  return { status, isFavorite, isLearned, toggleFavorite, setStatus };
}
