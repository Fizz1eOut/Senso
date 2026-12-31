import { client } from '~/api/client';
import type { ReviewBox, ReviewResult, ExerciseType } from '~/types/word-record.types';

export const insertReviewLog = (p: {
  userId: string;
  entryId: string;
  exercise: ExerciseType;
  result: ReviewResult;
  boxBefore: ReviewBox;
  boxAfter: ReviewBox;
}) =>
  client().from('review_logs').insert({
    user_id: p.userId,
    entry_id: p.entryId,
    exercise_type: p.exercise,
    result: p.result,
    box_before: p.boxBefore,
    box_after: p.boxAfter,
  });
