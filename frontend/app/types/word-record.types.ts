import type { DictionaryEntry } from '~/types/word.types';

export type WordStatus = 'learning' | 'learned';

export type SaveResult =
  | { ok: true }
  | { ok: false; reason: 'unauthorized' | 'error' };

export type ExerciseType = 'flashcard' | 'choice' | 'cloze' | 'typing' | 'listening';
export type ReviewBox = 1 | 2 | 3 | 4 | 5;
export type ReviewResult = 'again' | 'good' | 'easy';

export interface ReviewState {  
  box: ReviewBox;
  nextReviewAt: number | null;
  lastReviewedAt: number | null;
  reviewCount: number;
  lapses: number;
}

export interface WordRecord {
  word: string;
  entry: DictionaryEntry;
  searchedAt: number;
  status: WordStatus | null;
  savedAt: number | null;
  learnedAt: number | null;
  review?: ReviewState | null;
}
