import { client } from '~/api/client';
import { mapUserWordRow } from '~/utils/map-user-word-row';
import type { WordRecord, WordStatus } from '~/types/word-record.types';

export const fetchUserWords = async () => {
  const { data, error } = await client()
    .from('user_words')
    .select('status, saved_at, learned_at, entry:dictionary_entries(*)')
    .order('saved_at', { ascending: false });

  if (error || !data) return { data: null, error };

  return { data: data.flatMap((row) => mapUserWordRow(row) ?? []), error: null };
};

export const upsertUserWord = (p: {
  userId: string;
  entryId: string;
  status: WordStatus;
  savedAt: number;
  learnedAt: number | null;
}) =>
  client().from('user_words').upsert({
    user_id: p.userId,
    entry_id: p.entryId,
    status: p.status,
    saved_at: new Date(p.savedAt).toISOString(),
    learned_at: p.learnedAt ? new Date(p.learnedAt).toISOString() : null,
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
    });
