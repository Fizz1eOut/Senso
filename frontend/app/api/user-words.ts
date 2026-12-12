import { useSupabaseClient } from '#imports';
import type { Database } from '../../types/database';

const client = () => useSupabaseClient<Database>();

export const fetchUserWords = () =>
  client()
    .from('user_words')
    .select('status, saved_at, learned_at, entry:dictionary_entries(*)')
    .order('saved_at', { ascending: false });

export const upsertUserWord = (p: {
  userId: string;
  entryId: string;
  status: 'learning' | 'learned';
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

export const fetchEntryIdByWord = async (normalizedWord: string) => {
  const { data } = await client()
    .from('dictionary_entries')
    .select('id')
    .eq('normalized_word', normalizedWord)
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
};
