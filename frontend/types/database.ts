export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type DictionaryEntryRow = {
  id: string;
  word: string;
  normalized_word: string;
  source_lang: string;
  target_lang: string;
  created_at: string;
  short_translation: string;
  level: string;
  frequency: number;
  style: string;
  meanings: Json;
  collocations: Json;
  all_translations: Json;
  word_family: Json;
  examples: Json;
  key_takeaway: string;
  transcription: string | null;
  audio_url: string | null;
};

type UserWordRow = {
  user_id: string;
  entry_id: string;
  status: 'learning' | 'learned';
  saved_at: string;
  learned_at: string | null;
  box: number;
  next_review_at: string | null;
  last_reviewed_at: string | null;
  review_count: number;
  lapses: number;
};

type SearchHistoryRow = {
  user_id: string;
  entry_id: string;
  searched_at: string;
};

type ReviewLogRow = {
  id: string;
  user_id: string;
  entry_id: string;
  reviewed_at: string;
  exercise_type: 'flashcard' | 'choice' | 'cloze' | 'typing' | 'listening';
  result: 'again' | 'good' | 'easy';
  box_before: number;
  box_after: number;
};

type UserWordOptional =
  | 'saved_at'
  | 'learned_at'
  | 'box'
  | 'next_review_at'
  | 'last_reviewed_at'
  | 'review_count'
  | 'lapses';

export type Database = {
  public: {
    Tables: {
      dictionary_entries: {
        Row: DictionaryEntryRow;
        Insert: Omit<
          DictionaryEntryRow,
          'id' | 'source_lang' | 'target_lang' | 'created_at' | 'transcription' | 'audio_url'
        > &
          Partial<
            Pick<
              DictionaryEntryRow,
              'id' | 'source_lang' | 'target_lang' | 'created_at' | 'transcription' | 'audio_url'
            >
          >;
        Update: Partial<DictionaryEntryRow>;
        Relationships: [];
      };

      user_words: {
        Row: UserWordRow;
        Insert: Omit<UserWordRow, UserWordOptional> & Partial<Pick<UserWordRow, UserWordOptional>>;
        Update: Partial<UserWordRow>;
        Relationships: [
          {
            foreignKeyName: 'user_words_entry_id_fkey';
            columns: ['entry_id'];
            isOneToOne: false;
            referencedRelation: 'dictionary_entries';
            referencedColumns: ['id'];
          },
        ];
      };

      search_history: {
        Row: SearchHistoryRow;
        Insert: Omit<SearchHistoryRow, 'searched_at'> &
          Partial<Pick<SearchHistoryRow, 'searched_at'>>;
        Update: Partial<SearchHistoryRow>;
        Relationships: [
          {
            foreignKeyName: 'search_history_entry_id_fkey';
            columns: ['entry_id'];
            isOneToOne: false;
            referencedRelation: 'dictionary_entries';
            referencedColumns: ['id'];
          },
        ];
      };

      review_logs: {
        Row: ReviewLogRow;
        Insert: Omit<ReviewLogRow, 'id' | 'reviewed_at'> &
          Partial<Pick<ReviewLogRow, 'id' | 'reviewed_at'>>;
        Update: Partial<ReviewLogRow>;
        Relationships: [
          {
            foreignKeyName: 'review_logs_entry_id_fkey';
            columns: ['entry_id'];
            isOneToOne: false;
            referencedRelation: 'dictionary_entries';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      get_loader_word_pairs: {
        Args: { p_limit?: number; p_exclude?: string };
        Returns: { word: string; short_translation: string }[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
