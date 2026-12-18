import { client } from '~/api/client';

export const fetchEntryIdByWord = async (normalizedWord: string) => {
  const { data } = await client()
    .from('dictionary_entries')
    .select('id')
    .eq('normalized_word', normalizedWord)
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
};
