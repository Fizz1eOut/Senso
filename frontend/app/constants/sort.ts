export const SORT_OPTIONS = [
  { value: 'added-desc', label: 'Newest first' },
  { value: 'added-asc', label: 'Oldest first' },
  { value: 'frequency-desc', label: 'Most frequent' },
  { value: 'frequency-asc', label: 'Least frequent' },
] as const;

export type SortValue = typeof SORT_OPTIONS[number]['value'];
