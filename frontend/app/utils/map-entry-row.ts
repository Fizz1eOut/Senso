import type { Database } from '~~/types/database';
import type { DictionaryEntry } from '~/types/word.types';

type EntryRow = Database['public']['Tables']['dictionary_entries']['Row'];

export function mapEntryRow(row: EntryRow): DictionaryEntry {
  return {
    id: row.id,
    word: row.word,
    transcription: row.transcription,
    shortTranslation: row.short_translation,
    level: row.level,
    frequency: row.frequency,
    style: row.style,
    meanings: row.meanings as unknown as DictionaryEntry['meanings'],
    collocations: row.collocations as unknown as DictionaryEntry['collocations'],
    allTranslations: row.all_translations as unknown as DictionaryEntry['allTranslations'],
    wordFamily: row.word_family as unknown as DictionaryEntry['wordFamily'],
    examples: row.examples as unknown as DictionaryEntry['examples'],
    keyTakeaway: row.key_takeaway,
    audioUrl: row.audio_url,
  };
}
