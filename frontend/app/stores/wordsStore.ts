import { ref, computed, toRaw } from 'vue';
import { defineStore } from 'pinia';
import { normalizeWord } from '~/utils/normalize-word';
import { getAllWords, putWord, deleteWords } from '~/utils/words-db';
import { useAuthStore } from '~/stores/authStore';
import { upsertUserWord, deleteUserWord, fetchEntryIdByWord } from '~/api/user-words';
import type { DictionaryEntry } from '~/types/word.types';
import type { WordRecord, WordStatus, SaveResult } from '~/types/word-record.types';

const HISTORY_LIMIT = 7;

export const useWordsStore = defineStore('words', () => {
  const auth = useAuthStore();
  const records = ref<WordRecord[]>([]);

  const history = computed(() =>
    [...records.value]
      .sort((a, b) => b.searchedAt - a.searchedAt)
      .slice(0, HISTORY_LIMIT),
  );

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

  const getRecord = (word: string) => records.value.find(r => r.word === word);

  async function load() {
    try {
      records.value = await getAllWords();
    } catch (e) {
      console.error('Не удалось прочитать слова', e);
    }
  }

  async function persist(record: WordRecord) {
    try {
      await putWord(toRaw(record));
    } catch (e) {
      console.error('Failed to save the word', e);
    }
  }


  async function cleanup() {
    const inHistory = new Set(history.value.map((r) => r.word));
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
    await cleanup();
  }

  async function applyStatus(word: string, next: WordStatus | null): Promise<SaveResult> {
    if (!auth.isAuthenticated || !auth.user) return { ok: false, reason: 'unauthorized' };

    const record = records.value.find((r) => r.word === word);
    if (!record) return { ok: false, reason: 'error' };

    if (!record.entry.id) {
      const id = await fetchEntryIdByWord(record.word);
      if (!id) return { ok: false, reason: 'error' };
      record.entry.id = id;
    }

    const prev = { status: record.status, savedAt: record.savedAt, learnedAt: record.learnedAt };

    if (next === null) {
      record.status = null;
      record.savedAt = null;
      record.learnedAt = null;
    } else {
      record.status = next;
      record.savedAt = next === 'learning' ? Date.now() : (record.savedAt ?? Date.now());
      record.learnedAt = next === 'learned' ? Date.now() : null;
    }

    const userId = auth.user.id;
    const { error } = next === null
      ? await deleteUserWord(userId, record.entry.id)
      : await upsertUserWord({
        userId,
        entryId: record.entry.id,
        status: next,
        savedAt: record.savedAt!,
        learnedAt: record.learnedAt,
      });

    if (error) {
      Object.assign(record, prev);
      return { ok: false, reason: 'error' };
    }

    await persist(record);
    await cleanup();
    return { ok: true };
  }

  function toggleFavorite(word: string): Promise<SaveResult> {
    const record = records.value.find((r) => r.word === word);
    return applyStatus(word, record?.status === 'learning' ? null : 'learning');
  }

  async function setStatus(word: string, status: WordStatus): Promise<SaveResult> {
    const record = records.value.find((r) => r.word === word);
    if (record?.status === status) return { ok: true };
    return applyStatus(word, status);
  }

  return {
    records, history, favorites, learned,
    load, recordSearch, toggleFavorite, setStatus, getRecord
  };
});
