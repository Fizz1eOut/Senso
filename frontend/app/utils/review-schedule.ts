import type { ReviewBox, ReviewResult, ReviewState, WordRecord } from '~/types/word-record.types';

const DAY = 24 * 60 * 60 * 1000;
const INTERVAL_DAYS: Record<ReviewBox, number> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };
const STEP: Record<Exclude<ReviewResult, 'again'>, number> = { good: 1, easy: 2 };

const nextTime = (box: ReviewBox, now: number) => now + INTERVAL_DAYS[box] * DAY;

export function startReview(prev?: ReviewState | null, now = Date.now()): ReviewState {
  return {
    lastReviewedAt: null,
    reviewCount: 0,
    lapses: 0,
    ...prev,
    box: 1,
    nextReviewAt: nextTime(1, now),
  };
}

export function answer(state: ReviewState, result: ReviewResult, now = Date.now()): ReviewState {
  const box = result === 'again' ? 1 : (Math.min(state.box + STEP[result], 5) as ReviewBox);

  return {
    box,
    nextReviewAt: nextTime(box, now),
    lastReviewedAt: now,
    reviewCount: state.reviewCount + 1,
    lapses: state.lapses + (result === 'again' ? 1 : 0),
  };
}

export function isDue(record: WordRecord, now = Date.now()) {
  const time = record.review?.nextReviewAt;
  return time != null && time <= new Date(now).setHours(23, 59, 59, 999);
}

export function pickDue(records: WordRecord[], limit = 15) {
  return records
    .filter((r) => r.status === 'learned' && isDue(r))
    .sort((a, b) => a.review!.nextReviewAt! - b.review!.nextReviewAt!)
    .slice(0, limit);
}
