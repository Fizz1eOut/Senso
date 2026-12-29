import { client } from '~/api/client';
import { mapEntryRow } from '~/utils/map-entry-row';

export async function fetchHistory() {
  const { data, error } = await client()
    .from('search_history')
    .select('searched_at, dictionary_entries(*)')
    .order('searched_at', { ascending: false });

  const items = (data ?? []).flatMap((row) =>
    row.dictionary_entries
      ? [{ entry: mapEntryRow(row.dictionary_entries), searchedAt: Date.parse(row.searched_at) }]
      : [],
  );

  return { items, error };
}

export async function saveHistory(userId: string, list: { entryId: string; searchedAt: number }[]) {
  return await client()
    .from('search_history')
    .upsert(
      list.map((item) => ({
        user_id: userId,
        entry_id: item.entryId,
        searched_at: new Date(item.searchedAt).toISOString(),
      })),
      { onConflict: 'user_id,entry_id' },
    );
}
