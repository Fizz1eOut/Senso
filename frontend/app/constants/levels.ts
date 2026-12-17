export const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'] as const;

export type Level = typeof LEVELS[number];

export function normalizeLevel(value: string | null | undefined): Level | null {
  const normalized = value?.trim().toLowerCase();
  return LEVELS.find((item) => item === normalized) ?? null;
}
