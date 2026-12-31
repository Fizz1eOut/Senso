import { client } from '~/api/client';
import { mapUserWordRow } from '~/utils/map-user-word-row';
import { mapReview } from '~/utils/map-review';
import { toIso } from '~/utils/date';
import type { WordRecord, WordStatus, ReviewState } from '~/types/word-record.types';

export const fetchUserWords = async () => {
  const { data, error } = await client()
    .from('user_words')
    .select('status, saved_at, learned_at, box, next_review_at, last_reviewed_at, review_count, lapses, entry:dictionary_entries(*)')
    .order('saved_at', { ascending: false });

  if (error || !data) return { data: null, error };

  const words = data.flatMap((row) => {
    const word = mapUserWordRow(row);
    return word ? [{ ...word, review: mapReview(row) }] : [];
  });

  return { data: words, error: null };
};

export const upsertUserWord = (p: {
  userId: string;
  entryId: string;
  status: WordStatus;
  savedAt: number;
  learnedAt: number | null;
  review?: ReviewState | null;
}) =>
  client().from('user_words').upsert({
    user_id: p.userId,
    entry_id: p.entryId,
    status: p.status,
    saved_at: new Date(p.savedAt).toISOString(),
    learned_at: toIso(p.learnedAt),
    next_review_at: toIso(p.review?.nextReviewAt),
    ...(p.review && { box: p.review.box }),
  });

export const deleteUserWord = (userId: string, entryId: string) =>
  client().from('user_words').delete().match({ user_id: userId, entry_id: entryId });

export const saveUserWordStatus = (userId: string, record: WordRecord, next: WordStatus | null) =>
  next === null
    ? deleteUserWord(userId, record.entry.id)
    : upsertUserWord({
      userId,
      entryId: record.entry.id,
      status: next,
      savedAt: record.savedAt!,
      learnedAt: record.learnedAt,
      review: record.review,
    });

export const saveReview = (userId: string, entryId: string, review: ReviewState) =>
  client()
    .from('user_words')
    .update({
      box: review.box,
      next_review_at: toIso(review.nextReviewAt),
      last_reviewed_at: toIso(review.lastReviewedAt),
      review_count: review.reviewCount,
      lapses: review.lapses,
    })
    .match({ user_id: userId, entry_id: entryId });
