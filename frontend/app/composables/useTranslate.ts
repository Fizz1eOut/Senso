import { ref, onBeforeUnmount } from 'vue';
import { translateWord } from '~/api/translate';
import { getTranslateErrorMessage } from '~/utils/translate-error';
import { useWordsStore } from '~/stores/wordsStore';
import type { DictionaryEntry } from '~/types/word.types';

const LOADER_DELAY_MS = 250;
const LOADER_COMPLETE_FALLBACK_MS = 5_000;

export function useTranslate() {
  const wordsStore = useWordsStore();

  const entry = ref<DictionaryEntry | null>(null);
  const errorMessage = ref('');
  const submittedWord = ref('');
  const isLoading = ref(false);
  const showLoader = ref(false);
  const isReady = ref(false);

  let pending: DictionaryEntry | null = null;
  let loaderTimer: ReturnType<typeof setTimeout> | undefined;
  let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
  let abortController: AbortController | undefined;
  let isUnmounted = false;

  function resetLoader() {
    clearTimeout(loaderTimer);
    clearTimeout(fallbackTimer);
    showLoader.value = false;
    isReady.value = false;
  }

  function finish() {
    resetLoader();
    isLoading.value = false;
  }

  async function translate(word: string) {
    abortController?.abort();
    const controller = new AbortController();
    abortController = controller;

    isLoading.value = true;
    errorMessage.value = '';
    entry.value = null;
    pending = null;
    submittedWord.value = word;
    resetLoader();

    loaderTimer = setTimeout(() => (showLoader.value = true), LOADER_DELAY_MS);

    const { data, error } = await translateWord(word, controller.signal);

    if (isUnmounted || controller !== abortController) return;

    clearTimeout(loaderTimer);

    if (error?.kind === 'aborted') {
      finish();
      return;
    }

    if (error || !data) {
      finish();
      errorMessage.value = getTranslateErrorMessage(error);
      return;
    }

    wordsStore.recordSearch(data);

    if (showLoader.value) {
      pending = data;
      isReady.value = true;
      fallbackTimer = setTimeout(onLoaderComplete, LOADER_COMPLETE_FALLBACK_MS);
    } else {
      entry.value = data;
      isLoading.value = false;
    }
  }

  function onLoaderComplete() {
    if (isUnmounted || !isReady.value) return;

    entry.value = pending;
    pending = null;
    finish();
  }

  function closeEntry() {
    entry.value = null;
  }

  onBeforeUnmount(() => {
    isUnmounted = true;
    resetLoader();
    abortController?.abort();
  });

  return {
    entry,
    errorMessage,
    submittedWord,
    isLoading,
    showLoader,
    isReady,
    translate,
    onLoaderComplete,
    closeEntry,
  };
}
