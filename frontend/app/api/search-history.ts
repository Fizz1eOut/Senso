import { client } from '~/api/client';

export const fetchHistory = () =>
  client()
    .from('search_history')
    .select('searched_at, dictionary_entries(*)')
    .order('searched_at', { ascending: false });

export const saveHistory = (userId: string, entryId: string, searchedAt: number) =>
  client()
    .from('search_history')
    .upsert({
      user_id: userId,
      entry_id: entryId,
      searched_at: new Date(searchedAt).toISOString(),
    });
