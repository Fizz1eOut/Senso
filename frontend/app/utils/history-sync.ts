import { normalizeWord } from '~/utils/normalize-word';
import { saveHistory, type fetchHistory } from '~/api/search-history';
import { fetchEntryIdByWord } from '~/api/dictionary-entries';
import type { WordRecord } from '~/types/word-record.types';

type HistoryItem = Awaited<ReturnType<typeof fetchHistory>>['items'][number];

export async function pushHistory(userId: string, list: WordRecord[]) {
  const items: { entryId: string; searchedAt: number }[] = [];

  for (const r of list) {
    const entryId = r.entry.id || (await fetchEntryIdByWord(r.word));
    if (entryId) items.push({ entryId, searchedAt: r.searchedAt });
    else console.warn('No entry id for history', r.word);
  }
  if (!items.length) return;

  const { error } = await saveHistory(userId, items);
  if (error) console.error('Failed to save history', error);
}

export function findUnsynced(records: WordRecord[], items: HistoryItem[]) {
  const server = new Map(items.map((i) => [normalizeWord(i.entry.word), i.searchedAt]));
  return records.filter((r) => r.searchedAt > (server.get(r.word) ?? 0));
}

export function mergeHistory(records: WordRecord[], items: HistoryItem[]) {
  const merged = new Map(records.map((r) => [r.word, r]));

  for (const { entry, searchedAt } of items) {
    const word = normalizeWord(entry.word);
    const local = merged.get(word);
    merged.set(word, {
      status: null,
      savedAt: null,
      learnedAt: null,
      ...local,
      word,
      entry,
      searchedAt: Math.max(local?.searchedAt ?? 0, searchedAt),
    });
  }
  return [...merged.values()];
}
