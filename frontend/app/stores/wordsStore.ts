import { ref, computed, watch } from 'vue';
import { defineStore } from 'pinia';
import { normalizeWord } from '~/utils/normalize-word';
import { getAllWords, putWord, deleteWords } from '~/utils/words-db';
import { statusFields, mergeServerWords } from '~/utils/word-records';
import { answer, pickDue } from '~/utils/review-schedule';
import { useAuthStore } from '~/stores/authStore';
import { fetchUserWords, saveUserWordStatus, saveReview } from '~/api/user-words';
import { fetchEntryIdByWord } from '~/api/dictionary-entries';
import { fetchHistory } from '~/api/search-history';
import { insertReviewLog } from '~/api/review-logs';
import { pushHistory, findUnsynced, mergeHistory } from '~/utils/history-sync';
import type { DictionaryEntry } from '~/types/word.types';
import type {
  WordRecord,
  WordStatus,
  SaveResult,
  ReviewResult,
  ExerciseType,
} from '~/types/word-record.types';

const HISTORY_LIMIT = 7;

export const useWordsStore = defineStore('words', () => {
  const auth = useAuthStore();
  const records = ref<WordRecord[]>([]);
  const isSynced = ref(false);
  let loadPromise: Promise<void> | null = null;

  const allHistory = computed(() =>
    records.value
      .filter((r) => r.searchedAt)
      .sort((a, b) => b.searchedAt - a.searchedAt),
  );
  const recent = computed(() => allHistory.value.slice(0, HISTORY_LIMIT));
  const history = computed(() => (auth.userId ? allHistory.value : recent.value));

  const favorites = computed(() =>
    records.value
      .filter((r) => r.status === 'learning')
      .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0)),
  );

  const learned = computed(() =>
    records.value
      .filter((r) => r.status === 'learned')
      .sort((a, b) => (b.learnedAt ?? 0) - (a.learnedAt ?? 0)),
  );

  const getRecord = (word: string) => records.value.find((r) => r.word === word);

  function load() {
    loadPromise ??= (async () => {
      try {
        records.value = await getAllWords();
      } catch (e) {
        console.error('Could not read the words', e);
      }
    })();
    return loadPromise;
  }

  async function persist(record: WordRecord) {
    try {
      await putWord(JSON.parse(JSON.stringify(record)));
    } catch (e) {
      console.error('Failed to save the word', e);
    }
  }

  async function cleanup() {
    if (auth.userId) return;
    const inHistory = new Set(recent.value.map((r) => r.word));
    const stale = records.value.filter(
      (r) => !inHistory.has(r.word) && r.status === null,
    );
    if (!stale.length) return;

    records.value = records.value.filter((r) => !stale.includes(r));
    try {
      await deleteWords(stale.map((r) => r.word));
    } catch (e) {
      console.error('Failed to clean up history', e);
    }
  }

  async function replaceRecords(next: WordRecord[]) {
    records.value = next;
    await Promise.all(next.map(persist));
    await cleanup();
  }

  async function recordSearch(entry: DictionaryEntry) {
    const key = normalizeWord(entry.word);
    const existing = records.value.find((r) => r.word === key);

    const record: WordRecord = {
      status: null,
      savedAt: null,
      learnedAt: null,
      ...existing,
      word: key,
      entry,
      searchedAt: Date.now(),
    };

    records.value = [record, ...records.value.filter((r) => r.word !== key)];
    await persist(record);
    if (auth.userId) void pushHistory(auth.userId, [record]);
    await cleanup();
  }

  async function applyStatus(word: string, next: WordStatus | null): Promise<SaveResult> {
    const userId = auth.userId;
    if (!userId) return { ok: false, reason: 'unauthorized' };

    const record = getRecord(word);
    if (!record) return { ok: false, reason: 'error' };

    if (!record.entry.id) {
      const id = await fetchEntryIdByWord(record.word);
      if (!id) return { ok: false, reason: 'error' };
      record.entry.id = id;
    }

    const prev = {
      status: record.status,
      savedAt: record.savedAt,
      learnedAt: record.learnedAt,
      review: record.review,
    };
    Object.assign(record, statusFields(record, next));

    const { error } = await saveUserWordStatus(userId, record, next);
    if (error) {
      Object.assign(record, prev);
      return { ok: false, reason: 'error' };
    }

    await persist(record);
    await cleanup();
    return { ok: true };
  }

  function toggleFavorite(word: string): Promise<SaveResult> {
    const record = getRecord(word);
    return applyStatus(word, record?.status === 'learning' ? null : 'learning');
  }

  async function setStatus(word: string, status: WordStatus): Promise<SaveResult> {
    if (getRecord(word)?.status === status) return { ok: true };
    return applyStatus(word, status);
  }

  const getDue = () => pickDue(records.value);

  async function answerReview(
    word: string,
    result: ReviewResult,
    exercise: ExerciseType,
  ): Promise<SaveResult> {
    const userId = auth.userId;
    if (!userId) return { ok: false, reason: 'unauthorized' };

    const record = getRecord(word);
    if (record?.status !== 'learned' || !record.review) return { ok: false, reason: 'error' };

    const prev = record.review;
    const next = answer(prev, result);

    const { error } = await saveReview(userId, record.entry.id, next);
    if (error) return { ok: false, reason: 'error' };

    record.review = next;
    await persist(record);

    const { error: logError } = await insertReviewLog({
      userId,
      entryId: record.entry.id,
      exercise,
      result,
      boxBefore: prev.box,
      boxAfter: next.box,
    });
    if (logError) console.error('Failed to log the review', logError);

    return { ok: true };
  }

  async function syncFromServer() {
    if (!auth.userId) return;
    await load();

    const { data, error } = await fetchUserWords();
    if (error || !data) {
      console.error('Failed to sync words', error);
      return;
    }

    await replaceRecords(mergeServerWords(records.value, data));
    await syncHistory();
    isSynced.value = true;
  }

  async function resetStatuses() {
    const keys = records.value.map((r) => r.word);
    records.value = [];
    isSynced.value = false;
    await deleteWords(keys);
  }

  async function syncHistory() {
    const userId = auth.userId;
    if (!userId) return;

    const { items, error } = await fetchHistory();
    if (error) return console.error('Failed to load history', error);

    await pushHistory(userId, findUnsynced(records.value, items));
    await replaceRecords(mergeHistory(records.value, items));
  }

  if (import.meta.client) {
    watch(
      () => auth.userId,
      async (id, prevId) => {
        await load();
        if (id) await syncFromServer();
        else if (prevId) await resetStatuses();
      },
      { immediate: true },
    );
  }

  return {
    records, recent, history, favorites, learned, isSynced,
    load, syncFromServer, resetStatuses,
    recordSearch, toggleFavorite, setStatus, getRecord, syncHistory,
    getDue, answerReview,
  };
});
