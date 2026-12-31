import { normalizeWord } from '~/utils/normalize-word';
import type { WordRecord, WordStatus } from '~/types/word-record.types';
import { startReview } from '~/utils/review-schedule';

type StatusFields = Pick<WordRecord, 'status' | 'savedAt' | 'learnedAt' | 'review'>;
export type ServerWord = Pick<WordRecord, 'entry' | 'status' | 'savedAt' | 'learnedAt' | 'review'>;


export const withoutStatus = (r: WordRecord): WordRecord => ({
  ...r,
  status: null,
  savedAt: null,
  learnedAt: null,
  review: null,
});

export function statusFields(r: WordRecord, next: WordStatus | null, now = Date.now()): StatusFields {
  if (next === null) return { status: null, savedAt: null, learnedAt: null, review: null };

  const paused = r.review ? { ...r.review, nextReviewAt: null } : null;

  return {
    status: next,
    savedAt: next === 'learning' ? now : (r.savedAt ?? now),
    learnedAt: next === 'learned' ? now : null,
    review: next === 'learned' ? startReview(r.review, now) : paused,
  };
}

export function mergeServerWords(local: WordRecord[], remote: ServerWord[]): WordRecord[] {
  const localByWord = new Map(local.map((r) => [r.word, r]));
  const merged = new Map<string, WordRecord>();

  for (const row of remote) {
    const key = normalizeWord(row.entry.word);
    merged.set(key, { searchedAt: 0, ...localByWord.get(key), ...row, word: key });
  }

  const rest = local.filter((r) => !merged.has(r.word)).map(withoutStatus);
  return [...merged.values(), ...rest];
}
