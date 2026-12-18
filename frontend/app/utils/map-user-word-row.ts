import type { Database } from '../../types/database';
import type { ServerWord } from '~/utils/word-records';
import type { WordStatus } from '~/types/word-record.types';
import { mapEntryRow } from '~/utils/map-entry-row';

type EntryRow = Database['public']['Tables']['dictionary_entries']['Row'];

export interface UserWordRow {
  status: string;
  saved_at: string;
  learned_at: string | null;
  entry: EntryRow | null;
}

export function mapUserWordRow(row: UserWordRow): ServerWord | null {
  if (!row.entry) return null;

  return {
    status: row.status as WordStatus,
    savedAt: Date.parse(row.saved_at),
    learnedAt: row.learned_at ? Date.parse(row.learned_at) : null,
    entry: mapEntryRow(row.entry),
  };
}
