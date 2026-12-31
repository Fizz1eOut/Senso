import { toTime } from '~/utils/date';
import type { ReviewBox, ReviewState } from '~/types/word-record.types';

export const mapReview = (row: {
  box: number;
  next_review_at: string | null;
  last_reviewed_at: string | null;
  review_count: number;
  lapses: number;
}): ReviewState => ({
  box: row.box as ReviewBox,
  nextReviewAt: toTime(row.next_review_at),
  lastReviewedAt: toTime(row.last_reviewed_at),
  reviewCount: row.review_count,
  lapses: row.lapses,
}); 
